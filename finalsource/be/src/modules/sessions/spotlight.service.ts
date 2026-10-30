import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { IdempotencyRecords, MutationResponses, Participants, Principals, Sessions } from './session.entities';
import type { SessionIdentity } from './session-auth.guard';
import type { SpotlightCommandDto } from './spotlight.dto';

function hash(value: string): string { return createHash('sha256').update(value).digest('hex'); }
function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(Reflect.get(value, key))).join(',') + '}';
}
function storedEnvelope(value: unknown): { success: true; message: string; data: DbRow } {
  if (!value || typeof value !== 'object' || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string'
    || !('data' in value) || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
  return { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) };
}

@Injectable()
export class SpotlightService {
  private readonly logger = new Logger('SpotlightSecurity');
  private readonly limits = new Map<string, { expires: number; calls: number }>();
  private global = { expires: 0, calls: 0 };
  private active = 0;
  constructor(private readonly database: DataSource) {}

  async update(id: string, key: string | undefined, command: SpotlightCommandDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || !key?.trim() || key.length > 256) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) { this.logger.warn({ event: 'spotlight_scope_rejected' }); throw new ForbiddenException(safeMessage); }
    const time = Date.now();
    for (const [k, value] of this.limits) if (value.expires <= time) this.limits.delete(k);
    if (this.global.expires <= time) this.global = { expires: time + 60_000, calls: 0 };
    const limitKey = hash(identity.principalId + ':' + id);
    const limit = this.limits.get(limitKey) ?? { expires: time + 60_000, calls: 0 };
    if ((!this.limits.has(limitKey) && this.limits.size >= 10_000) || ++limit.calls > 60 || ++this.global.calls > 600 || this.active >= 20) {
      this.logger.warn({ event: 'spotlight_rate_limit' }); throw new ServiceUnavailableException(safeMessage);
    }
    this.limits.set(limitKey, limit);
    const decoded: unknown = JSON.parse(JSON.stringify(command));
    const payloadHash = hash(canonical({ method: 'PATCH', path: `/api/v1/sessions/${id}/spotlight`, body: decoded }));
    const keyHash = Buffer.from(hash(key), 'hex'); const operation = 'spotlight.update';
    this.active++;
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          return await this.database.transaction('SERIALIZABLE', async manager => {
            const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
            if (!session) throw new NotFoundException(safeMessage);
            const principal = await internalQuery(manager, Principals).where('r.id = :principalId', identity).getOne();
            if (!principal) throw new ForbiddenException(safeMessage);
            const previous = await internalQuery(manager, IdempotencyRecords).where('r.principalId = :principalId AND r.sessionId = :sessionId AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { ...identity, operation, keyHash }).getOne();
            const now = new Date();
            if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
            if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
              if (str(previous, 'payloadHash') !== payloadHash) throw new ConflictException(safeMessage);
              const saved = await internalQuery(manager, MutationResponses).where('r.id = :responseId', { responseId: str(previous, 'responseReference') }).getOne();
              if (!saved) throw new ServiceUnavailableException(safeMessage);
              return new CommittedResponse(integer(saved, 'httpStatus'), storedEnvelope(saved.responseBody));
            }
            const actor = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
            if (!actor || !['HOST', 'BROADCASTER', 'STAGE_PARTICIPANT'].includes(str(actor, 'role'))) throw new ForbiddenException(safeMessage);
            if (str(session, 'status') !== 'LIVE') throw new UnprocessableEntityException(safeMessage);
            if (command.expectedVersion < 1 || command.expectedVersion > 2_147_483_647) throw new UnprocessableEntityException(safeMessage);
            const version = integer(session, 'version');
            if (version !== command.expectedVersion) throw new ConflictException(safeMessage);
            if (command.targetParticipantId !== null && (!uuidPattern.test(command.targetParticipantId) || !await internalQuery(manager, Participants).where('r.id = :target AND r.sessionId = :id AND r.status = :status', { target: command.targetParticipantId, id, status: 'JOINED' }).getOne())) throw new UnprocessableEntityException(safeMessage);
            if (version >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
            if (previous) {
              await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
              if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
            }
            const patch = { spotlightedParticipantId: command.targetParticipantId, version: version + 1 };
            const updated = await manager.getRepository(Sessions).update({ id, version }, patch);
            if (updated.affected !== 1) throw new ConflictException(safeMessage);
            const data: DbRow = { session: publicRow({ ...session, ...patch }, ['kind', 'status', 'version', 'hostParticipantId', 'spotlightedParticipantId', 'endedAt'], 'sessionId') };
            const responseBody = { success: true as const, message: 'Request completed.', data }; const responseId = randomUUID();
            await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody, createdAt: now });
            await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
            this.logger.log({ event: 'spotlight_update', outcome: 'committed', action: command.targetParticipantId === null ? 'clear' : 'set' });
            return new CommittedResponse(200, responseBody);
          });
        } catch (failure: unknown) {
          if (failure instanceof QueryFailedError) {
            const driver: unknown = failure.driverError; const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
            if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
            this.logger.warn({ event: 'spotlight_transaction_rejected', kind: errno === 1062 ? 'constraint' : 'infrastructure' });
            if (errno === 1062) throw new ConflictException(safeMessage);
            throw new ServiceUnavailableException(safeMessage);
          }
          this.logger.warn({ event: 'spotlight_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
          if (failure instanceof HttpException) throw failure;
          throw new ServiceUnavailableException(safeMessage);
        }
      }
      throw new ServiceUnavailableException(safeMessage);
    } finally { this.active--; }
  }
}
