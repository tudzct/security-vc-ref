import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { IdempotencyRecords, MutationResponses, Participants, Principals, ReactionEvents, Sessions } from './session.entities';
import { date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { reactionCodes, type ReactionCode } from './reaction.dto';
import type { SessionIdentity } from './session-auth.guard';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const reactionFields = ['sessionId', 'participantId', 'reaction', 'createdAt', 'sequence'] as const;
@Injectable()
export class ReactionService {
  private readonly logger = new Logger('ReactionSecurity');
  private readonly limits = new Map<string, { until: number; calls: number }>();
  constructor(private readonly database: DataSource) {}

  private identity(id: string, identity: SessionIdentity | undefined, operation: 'create'): SessionIdentity {
    if (!uuidPattern.test(id)) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) {
      this.logger.warn({ event: 'reaction_scope_rejected', operation });
      throw new ForbiddenException(safeMessage);
    }
    const now = Date.now();
    for (const [key, value] of this.limits) if (value.until <= now) this.limits.delete(key);
    // Per-principal AND global budgets; finite key cardinality and 60s expiry.
    for (const [key, maximum] of [[operation + ':global', 600], [operation + ':' + digest(id + ':' + identity.principalId), 30]] as const) {
      const budget = this.limits.get(key) ?? { until: now + 60_000, calls: 0 };
      if ((!this.limits.has(key) && this.limits.size >= 10_000) || ++budget.calls > maximum) {
        this.logger.warn({ event: 'reaction_budget_rejected', operation });
        throw new ServiceUnavailableException(safeMessage);
      }
      this.limits.set(key, budget);
    }
    return identity;
  }

  async create(id: string, key: string | undefined, reaction: ReactionCode, access: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.identity(id, access, 'create');
    if (typeof key !== 'string' || !key.trim() || Buffer.byteLength(key) > 2048 || !reactionCodes.includes(reaction)) throw new BadRequestException(safeMessage);
    const payloadHash = digest(JSON.stringify({ body: reaction, method: 'POST', path: `/api/v1/sessions/${id}/reactions` }));
    const keyHash = Buffer.from(digest(key), 'hex');
    const operation = 'reaction.send';
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.database.transaction('SERIALIZABLE', async manager => {
          const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
          if (!session) throw new NotFoundException(safeMessage);
          if (!await internalQuery(manager, Principals).where('r.id = :principalId', identity).getOne()) throw new ForbiddenException(safeMessage);
          const previous = await internalQuery(manager, IdempotencyRecords).where('r.principalId = :principalId AND r.sessionId = :sessionId AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { ...identity, operation, keyHash }).getOne();
          const now = new Date();
          if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
          if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
            if (str(previous, 'payloadHash') !== payloadHash) throw new ConflictException(safeMessage);
            const stored = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
            const envelope: unknown = stored?.responseBody;
            if (!stored || integer(stored, 'httpStatus') !== 201 || !envelope || typeof envelope !== 'object' || !('success' in envelope) || envelope.success !== true
              || !('message' in envelope) || typeof envelope.message !== 'string' || !('data' in envelope) || !envelope.data || typeof envelope.data !== 'object' || Array.isArray(envelope.data)) throw new ServiceUnavailableException(safeMessage);
            this.logger.log({ event: 'reaction_command_replay', outcome: 'committed' });
            return new CommittedResponse(201, { success: true, message: envelope.message, data: Object.fromEntries(Object.entries(envelope.data)) });
          }
          const member = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
          if (!member) throw new ForbiddenException(safeMessage);
          if (str(session, 'status') === 'ENDED') throw new UnprocessableEntityException(safeMessage);
          const version = integer(session, 'version');
          if (version >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          const event: DbRow = { id: randomUUID(), sessionId: id, participantId: str(member, 'id'), reaction, createdAt: now, sequence: version + 1 };
          await manager.getRepository(ReactionEvents).insert(event);
          await manager.getRepository(Sessions).update(id, { version: version + 1 });
          const envelope = { success: true as const, message: 'Request completed.', data: { reaction: publicRow(event, reactionFields, 'reactionId') } };
          const responseId = randomUUID();
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 201, responseBody: envelope, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          this.logger.log({ event: 'reaction_command_created', outcome: 'validated' });
          return new CommittedResponse(201, envelope);
        });
      } catch (failure: unknown) {
        if (failure instanceof QueryFailedError) {
          const driver: unknown = failure.driverError;
          const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
          if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
          this.logger.warn({ event: 'reaction_transaction_rejected', kind: errno === 1062 ? 'constraint' : 'infrastructure' });
          if (errno === 1062) throw new ConflictException(safeMessage);
          throw new ServiceUnavailableException(safeMessage);
        }
        this.logger.warn({ event: 'reaction_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
        if (failure instanceof HttpException) throw failure;
        throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
}
