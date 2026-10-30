import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { ChatMessages } from './chat.entity';
import { IdempotencyRecords, MutationResponses, Participants, Principals, Sessions } from './session.entities';
import { date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import type { ChatPageDto } from './chat.dto';
import type { SessionIdentity } from './session-auth.guard';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const messageFields = ['sessionId', 'senderParticipantId', 'body', 'sentAt', 'sequence'] as const;
@Injectable()
export class ChatService {
  private readonly logger = new Logger('ChatSecurity');
  private readonly limits = new Map<string, { until: number; calls: number }>();
  constructor(private readonly database: DataSource, private readonly config: ConfigService) {}

  private identity(id: string, identity: SessionIdentity | undefined, operation: 'create' | 'list'): SessionIdentity {
    if (!uuidPattern.test(id)) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) {
      this.logger.warn({ event: 'chat_scope_rejected', operation });
      throw new ForbiddenException(safeMessage);
    }
    const now = Date.now();
    for (const [key, value] of this.limits) if (value.until <= now) this.limits.delete(key);
    // Per-principal AND global budgets; finite key cardinality and 60s expiry.
    for (const [key, maximum] of [[operation + ':global', operation === 'create' ? 600 : 1200], [operation + ':' + digest(id + ':' + identity.principalId), operation === 'create' ? 30 : 120]] as const) {
      const budget = this.limits.get(key) ?? { until: now + 60_000, calls: 0 };
      if ((!this.limits.has(key) && this.limits.size >= 10_000) || ++budget.calls > maximum) {
        this.logger.warn({ event: 'chat_budget_rejected', operation });
        throw new ServiceUnavailableException(safeMessage);
      }
      this.limits.set(key, budget);
    }
    return identity;
  }

  private encodeCursor(sessionId: string, sequence: number): string {
    const payload = Buffer.from(JSON.stringify({ v: 1, sessionId, collection: 'messages', sequence })).toString('base64url');
    const mac = createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('messages-cursor:' + payload).digest('base64url');
    return payload + '.' + mac;
  }
  private decodeCursor(sessionId: string, cursor: string | undefined): number {
    if (cursor === undefined) return 0;
    try {
      if (cursor.length < 1 || cursor.length > 2048) throw new Error('invalid');
      const parts = cursor.split('.');
      if (parts.length !== 2 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) throw new Error('invalid');
      const [payload, signature] = parts;
      const bytes = Buffer.from(payload, 'base64url'), received = Buffer.from(signature, 'base64url');
      if (bytes.toString('base64url') !== payload || received.toString('base64url') !== signature) throw new Error('invalid');
      const expected = createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('messages-cursor:' + payload).digest();
      if (received.length !== expected.length || !timingSafeEqual(received, expected)) throw new Error('invalid');
      const value: unknown = JSON.parse(bytes.toString('utf8'));
      if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).sort().join(',') !== 'collection,sequence,sessionId,v'
        || !('v' in value) || value.v !== 1 || !('sessionId' in value) || value.sessionId !== sessionId
        || !('collection' in value) || value.collection !== 'messages' || !('sequence' in value) || typeof value.sequence !== 'number'
        || !Number.isSafeInteger(value.sequence) || value.sequence < 0) throw new Error('invalid');
      return value.sequence;
    } catch {
      this.logger.warn({ event: 'chat_cursor_rejected' });
      throw new BadRequestException(safeMessage);
    }
  }

  async list(id: string, query: ChatPageDto, access: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.identity(id, access, 'list');
    if (!Number.isInteger(query.pageSize) || query.pageSize < 1 || query.pageSize > 50) throw new BadRequestException(safeMessage);
    const after = this.decodeCursor(id, query.cursor);
    try {
      return await this.database.transaction('REPEATABLE READ', async manager => {
        const member = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
        if (!member) throw new ForbiddenException(safeMessage);
        const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).getOne();
        if (!session) throw new NotFoundException(safeMessage);
        if (str(session, 'status') === 'ENDED') throw new ForbiddenException(safeMessage);
        const messages = await internalQuery(manager, ChatMessages).where('r.sessionId = :id AND r.sequence > :after', { id, after }).orderBy('r.sequence', 'ASC').take(query.pageSize).getMany();
        const last = messages.at(-1);
        const data = { items: messages.map(row => publicRow(row, messageFields, 'messageId')), nextCursor: this.encodeCursor(id, last ? integer(last, 'sequence') : after) };
        this.logger.log({ event: 'chat_history_read', outcome: 'authorized' });
        return new CommittedResponse(200, { success: true, message: 'Request completed.', data });
      });
    } catch (failure: unknown) {
      if (failure instanceof HttpException) throw failure;
      this.logger.warn({ event: 'chat_history_unavailable' });
      throw new ServiceUnavailableException(safeMessage);
    }
  }

  async create(id: string, key: string | undefined, body: string, access: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.identity(id, access, 'create');
    if (typeof key !== 'string' || !key.trim() || Buffer.byteLength(key) > 2048 || typeof body !== 'string') throw new BadRequestException(safeMessage);
    const payloadHash = digest(JSON.stringify({ body, method: 'POST', path: `/api/v1/sessions/${id}/chat/messages` }));
    const keyHash = Buffer.from(digest(key), 'hex');
    const operation = 'chat.send';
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
            this.logger.log({ event: 'chat_command_replay', outcome: 'committed' });
            return new CommittedResponse(201, { success: true, message: envelope.message, data: Object.fromEntries(Object.entries(envelope.data)) });
          }
          const member = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
          if (!member) throw new ForbiddenException(safeMessage);
          if (str(session, 'status') === 'ENDED') throw new UnprocessableEntityException(safeMessage);
          const text = body.trim();
          if (Array.from(text).length < 1 || Array.from(text).length > 1000 || /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(text)) throw new UnprocessableEntityException(safeMessage);
          const version = integer(session, 'version');
          if (version >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          const message: DbRow = { id: randomUUID(), sessionId: id, senderParticipantId: str(member, 'id'), body: text, sentAt: now, sequence: version + 1 };
          await manager.getRepository(ChatMessages).insert(message);
          await manager.getRepository(Sessions).update(id, { version: version + 1 });
          const envelope = { success: true as const, message: 'Request completed.', data: { message: publicRow(message, messageFields, 'messageId') } };
          const responseId = randomUUID();
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 201, responseBody: envelope, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          this.logger.log({ event: 'chat_command_created', outcome: 'validated' });
          return new CommittedResponse(201, envelope);
        });
      } catch (failure: unknown) {
        if (failure instanceof QueryFailedError) {
          const driver: unknown = failure.driverError;
          const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
          if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
          this.logger.warn({ event: 'chat_transaction_rejected', kind: errno === 1062 ? 'constraint' : 'infrastructure' });
          if (errno === 1062) throw new ConflictException(safeMessage);
          throw new ServiceUnavailableException(safeMessage);
        }
        this.logger.warn({ event: 'chat_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
        if (failure instanceof HttpException) throw failure;
        throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
}
