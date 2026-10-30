import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { bool, date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { IdempotencyRecords, LiveStreams, MutationResponses, Participants, Principals, Sessions, StageRequests } from './session.entities';
import type { SessionIdentity } from './session-auth.guard';
import type { StageCommandDto } from './stage.dto';

function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(Reflect.get(value, key))).join(',') + '}';
}
function hash(value: string): string { return createHash('sha256').update(value).digest('hex'); }
function increment(value: number): number {
  if (value >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
  return value + 1;
}
function storedEnvelope(value: unknown): { success: true; message: string; data: DbRow } {
  if (!value || typeof value !== 'object' || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string'
    || !('data' in value) || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
  return { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) };
}

@Injectable()
export class StageService {
  private readonly logger = new Logger('StageSecurity');
  private readonly limits = new Map<string, { expires: number; calls: number }>();
  constructor(private readonly database: DataSource) {}

  async submit(id: string, key: string | undefined, body: StageCommandDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || !key?.trim()) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) {
      this.logger.warn({ event: 'stage_scope_rejected' });
      throw new ForbiddenException(safeMessage);
    }
    const time = Date.now();
    for (const [k, value] of this.limits) if (value.expires <= time) this.limits.delete(k);
    const limitKey = hash(identity.principalId + ':' + id);
    const limit = this.limits.get(limitKey) ?? { expires: time + 60_000, calls: 0 };
    if ((!this.limits.has(limitKey) && this.limits.size >= 10_000) || ++limit.calls > 30) {
      this.logger.warn({ event: 'stage_rate_limit' });
      throw new ServiceUnavailableException(safeMessage);
    }
    this.limits.set(limitKey, limit);
    // JSON round-trip excludes TS-only undefined properties but retains explicit nulls.
    const decoded: unknown = JSON.parse(JSON.stringify(body));
    const payloadHash = hash(canonical({ method: 'POST', path: `/api/v1/sessions/${id}/stage-request-commands`, body: decoded }));
    const keyHash = Buffer.from(hash(key), 'hex');
    const operation = body.action === 'ACCEPT' || body.action === 'REJECT' ? 'stage.decide' : 'stage.submit';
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
            const stored = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
            if (!stored) throw new ServiceUnavailableException(safeMessage);
            return new CommittedResponse(integer(stored, 'httpStatus'), storedEnvelope(stored.responseBody));
          }
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          const participant = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
          if (!participant) throw new ForbiddenException(safeMessage);
          const participantId = str(participant, 'id');
          const stream = await internalQuery(manager, LiveStreams).where('r.sessionId = :id', { id }).getOne();
          if (str(session, 'status') === 'ENDED' || str(session, 'kind') !== 'LIVE_STREAM' || !stream || str(stream, 'status') !== 'LIVE') throw new UnprocessableEntityException(safeMessage);
          let request: DbRow;
          let targetParticipant = participant;
          if (body.action === 'CREATE') {
            if (str(participant, 'role') !== 'VIEWER') throw new ForbiddenException(safeMessage);
            if (body.requestId != null || body.expectedVersion != null) throw new UnprocessableEntityException(safeMessage);
            const pending = await internalQuery(manager, StageRequests).where('r.sessionId = :id AND r.participantId = :participantId AND r.status = :status', { id, participantId, status: 'PENDING' }).getOne();
            if (pending) throw new ConflictException(safeMessage);
            request = { id: randomUUID(), sessionId: id, participantId, status: 'PENDING', version: 1, createdAt: now, decidedAt: null, decidedByParticipantId: null };
            await manager.getRepository(StageRequests).insert(request);
          } else if (body.action === 'CANCEL') {
            if (!body.requestId || body.expectedVersion == null || body.expectedVersion < 1 || body.expectedVersion > 2_147_483_647) throw new UnprocessableEntityException(safeMessage);
            const owned = await internalQuery(manager, StageRequests).where('r.id = :requestId AND r.sessionId = :id AND r.participantId = :participantId', { requestId: body.requestId, id, participantId }).getOne();
            if (!owned) throw new NotFoundException(safeMessage);
            if (str(owned, 'status') !== 'PENDING' || integer(owned, 'version') !== body.expectedVersion) throw new ConflictException(safeMessage);
            const patch = { status: 'CANCELLED', version: increment(body.expectedVersion), decidedAt: now, decidedByParticipantId: null };
            const changed = await manager.getRepository(StageRequests).update({ id: body.requestId, sessionId: id, participantId, status: 'PENDING', version: body.expectedVersion }, patch);
            if (changed.affected !== 1) throw new ConflictException(safeMessage);
            request = { ...owned, ...patch };
          } else if (body.action === 'ACCEPT' || body.action === 'REJECT') {
            if (str(participant, 'role') !== 'HOST') throw new ForbiddenException(safeMessage);
            if (!body.requestId || body.expectedVersion == null || body.expectedVersion < 1 || body.expectedVersion > 2_147_483_647) throw new UnprocessableEntityException(safeMessage);
            const pending = await internalQuery(manager, StageRequests).where('r.id = :requestId AND r.sessionId = :id', { requestId: body.requestId, id }).getOne();
            if (!pending) throw new NotFoundException(safeMessage);
            if (str(pending, 'status') !== 'PENDING' || integer(pending, 'version') !== body.expectedVersion) throw new ConflictException(safeMessage);
            const viewer = await internalQuery(manager, Participants).where('r.id = :participantId AND r.sessionId = :id', { participantId: str(pending, 'participantId'), id }).getOne();
            if (!viewer || str(viewer, 'status') !== 'JOINED' || str(viewer, 'role') !== 'VIEWER') throw new UnprocessableEntityException(safeMessage);
            if (body.action === 'ACCEPT') {
              const occupied = await internalQuery(manager, Participants).where('r.sessionId = :id AND r.status = :status AND r.role <> :role', { id, status: 'JOINED', role: 'VIEWER' }).getCount();
              if (occupied >= 10) throw new UnprocessableEntityException(safeMessage);
              const version = integer(viewer, 'version');
              const promotion = { role: 'STAGE_PARTICIPANT', version: increment(version) };
              const promoted = await manager.getRepository(Participants).update({ id: str(viewer, 'id'), sessionId: id, role: 'VIEWER', status: 'JOINED', version }, promotion);
              if (promoted.affected !== 1) throw new ConflictException(safeMessage);
              targetParticipant = { ...viewer, ...promotion };
            } else targetParticipant = viewer;
            const patch = { status: body.action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED', version: increment(body.expectedVersion), decidedAt: now, decidedByParticipantId: participantId };
            const changed = await manager.getRepository(StageRequests).update({ id: body.requestId, sessionId: id, status: 'PENDING', version: body.expectedVersion }, patch);
            if (changed.affected !== 1) throw new ConflictException(safeMessage);
            request = { ...pending, ...patch };
            this.logger.log({ event: 'stage_decision', action: body.action, outcome: 'validated' });
          } else throw new UnprocessableEntityException(safeMessage);
          const sessionVersion = increment(integer(session, 'version'));
          await manager.getRepository(Sessions).update(id, { version: sessionVersion });
          const publicParticipant = publicRow(targetParticipant, ['sessionId','displayName','role','status','microphoneEnabled','cameraEnabled','version','joinedAt','leftAt'], 'participantId');
          publicParticipant.microphoneEnabled = bool(targetParticipant, 'microphoneEnabled'); publicParticipant.cameraEnabled = bool(targetParticipant, 'cameraEnabled');
          const data: DbRow = { request: publicRow(request, ['sessionId','participantId','status','version','decidedByParticipantId','createdAt','decidedAt'], 'requestId'), participant: publicParticipant, sessionVersion };
          const responseBody = { success: true as const, message: 'Request completed.', data };
          const responseId = randomUUID();
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          return new CommittedResponse(200, responseBody);
        });
      } catch (failure: unknown) {
        if (failure instanceof QueryFailedError) {
          const driver: unknown = failure.driverError;
          const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
          if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
          this.logger.warn({ event: 'stage_transaction_rejected', kind: errno === 1062 ? 'constraint' : 'infrastructure' });
          if (errno === 1062) throw new ConflictException(safeMessage);
          throw new ServiceUnavailableException(safeMessage);
        }
        this.logger.warn({ event: 'stage_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
        if (failure instanceof HttpException) throw failure;
        throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
}
