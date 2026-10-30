import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { bool, date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { ContentShares, IdempotencyRecords, MutationResponses, Participants, Principals, Sessions, StageRequests, LiveStreams, Recordings } from './session.entities';
import { Departures } from './departure.entity';
import type { DepartureCommandDto } from './departure.dto';
import type { SessionIdentity } from './session-auth.guard';
import { DepartureCleanup } from './departure-cleanup.service';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
function next(version: number): number { if (version >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage); return version + 1; }
function envelope(value: unknown): { success: true; message: string; data: DbRow } {
  if (!value || typeof value !== 'object' || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string' || !('data' in value) || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
  return { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) };
}
@Injectable()
export class DepartureService {
  private readonly logger = new Logger('DepartureSecurity');
  private readonly budgets = new Map<string, { until: number; count: number }>();
  constructor(private readonly db: DataSource, private readonly cleanup: DepartureCleanup) {}
  async leave(id: string, key: string | undefined, body: DepartureCommandDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || typeof key !== 'string' || !key.trim() || Buffer.byteLength(key) > 2048 || !Number.isSafeInteger(body.expectedVersion)) throw new BadRequestException(safeMessage);
    if (!identity || identity.sessionId !== id) { this.logger.warn({ event: 'departure_scope_rejected' }); throw new ForbiddenException(safeMessage); }
    const nowMs = Date.now();
    for (const [name, budget] of this.budgets) if (budget.until <= nowMs) this.budgets.delete(name);
    for (const [name, limit] of [['global', 600], [digest(id + identity.principalId), 60]] as const) {
      const budget = this.budgets.get(name) ?? { until: nowMs + 60_000, count: 0 };
      if ((!this.budgets.has(name) && this.budgets.size >= 10_000) || ++budget.count > limit) { this.logger.warn({ event: 'departure_budget_rejected' }); throw new ServiceUnavailableException(safeMessage); }
      this.budgets.set(name, budget);
    }
    const operation = 'session.departure', keyHash = Buffer.from(digest(key), 'hex');
    // Sorted decoded schema fields; explicit presence is required by the DTO. Credentials are excluded.
    const payloadHash = digest(JSON.stringify({ method: 'POST', path: `/api/v1/sessions/${id}/departure-commands`, body: { expectedVersion: body.expectedVersion, kind: body.kind } }));
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await this.db.transaction('SERIALIZABLE', async manager => {
          const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
          if (!session) throw new NotFoundException(safeMessage);
          if (!await internalQuery(manager, Principals).where('r.id = :id', { id: identity.principalId }).getOne()) throw new ForbiddenException(safeMessage);
          const previous = await internalQuery(manager, IdempotencyRecords).where('r.principalId = :pid AND r.sessionId = :sid AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { pid: identity.principalId, sid: id, operation, keyHash }).getOne();
          const now = new Date();
          if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
          if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
            if (str(previous, 'payloadHash') !== payloadHash) throw new ConflictException(safeMessage);
            const saved = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
            if (!saved || integer(saved, 'httpStatus') !== 200) throw new ServiceUnavailableException(safeMessage);
            this.logger.log({ event: 'departure_replayed' });
            return { response: new CommittedResponse(200, envelope(saved.responseBody)), fresh: false };
          }
          const participant = await internalQuery(manager, Participants).where('r.sessionId = :sid AND r.principalId = :pid AND r.status = :status', { sid: id, pid: identity.principalId, status: 'JOINED' }).getOne();
          if (!participant || (body.kind === 'END' ? str(participant, 'role') !== 'HOST' : str(participant, 'role') === 'HOST')) throw new ForbiddenException(safeMessage);
          if (!['LEAVE', 'END'].includes(body.kind) || str(session, 'status') === 'ENDED' || body.expectedVersion < 1 || body.expectedVersion > 2_147_483_647) throw new UnprocessableEntityException(safeMessage);
          if (integer(session, 'version') !== body.expectedVersion) throw new ConflictException(safeMessage);
          const pid = str(participant, 'id'), revision = next(integer(session, 'version'));
          const ending = body.kind === 'END';
          const patch: DbRow = { status: 'LEFT', leftAt: now, microphoneEnabled: false, cameraEnabled: false, version: next(integer(participant, 'version')), ...(!ending && str(participant, 'role') === 'STAGE_PARTICIPANT' ? { role: 'VIEWER' } : {}) };
          const members = ending ? await internalQuery(manager, Participants).where('r.sessionId = :sid AND r.status = :status', { sid: id, status: 'JOINED' }).getMany() : [participant];
          for (const member of members) await manager.getRepository(Participants).update({ id: str(member, 'id'), sessionId: id }, { status: 'LEFT', leftAt: now, microphoneEnabled: false, cameraEnabled: false, version: next(integer(member, 'version')), ...(!ending && str(member, 'role') === 'STAGE_PARTICIPANT' ? { role: 'VIEWER' } : {}) });
          const sharesQuery = internalQuery(manager, ContentShares).where('r.sessionId = :sid AND r.status = :status', { sid: id, status: 'ACTIVE' });
          if (!ending) sharesQuery.andWhere('r.ownerParticipantId = :pid', { pid });
          for (const share of await sharesQuery.getMany()) await manager.getRepository(ContentShares).update({ id: str(share, 'id'), sessionId: id }, { status: 'STOPPED', stoppedAt: now, version: next(integer(share, 'version')) });
          const requestsQuery = internalQuery(manager, StageRequests).where('r.sessionId = :sid AND r.status = :status', { sid: id, status: 'PENDING' });
          if (!ending) requestsQuery.andWhere('r.participantId = :pid', { pid });
          for (const request of await requestsQuery.getMany()) await manager.getRepository(StageRequests).update({ id: str(request, 'id'), sessionId: id }, { status: 'CANCELLED', decidedAt: now, version: next(integer(request, 'version')) });
          if (ending) {
            const streams = await internalQuery(manager, LiveStreams).where('r.sessionId = :sid AND r.status <> :status', { sid: id, status: 'ENDED' }).getMany();
            for (const stream of streams) await manager.getRepository(LiveStreams).update({ id: str(stream, 'id'), sessionId: id }, { status: 'ENDED', endedAt: now, version: next(integer(stream, 'version')) });
            const recordings = await internalQuery(manager, Recordings).where('r.sessionId = :sid AND r.status IN (:...statuses)', { sid: id, statuses: ['STARTING', 'RECORDING'] }).getMany();
            for (const recording of recordings) await manager.getRepository(Recordings).update({ id: str(recording, 'id'), sessionId: id }, { status: 'STOPPED', stoppedAt: now, version: next(integer(recording, 'version')) });
          }
          const departure: DbRow = { id: randomUUID(), sessionId: id, participantId: pid, kind: body.kind, createdAt: now };
          await manager.getRepository(Departures).insert(departure);
          const sessionPatch: DbRow = { version: revision, ...(ending ? { status: 'ENDED', endedAt: now } : {}) };
          await manager.getRepository(Sessions).update(id, sessionPatch);
          const publicParticipant = publicRow({ ...participant, ...patch }, ['sessionId','displayName','role','status','microphoneEnabled','cameraEnabled','version','joinedAt','leftAt'], 'participantId');
          publicParticipant.microphoneEnabled = bool(patch, 'microphoneEnabled'); publicParticipant.cameraEnabled = bool(patch, 'cameraEnabled');
          const data = { departure: publicRow(departure, ['sessionId','participantId','kind','createdAt'], 'departureId'), session: publicRow({ ...session, ...sessionPatch }, ['kind','status','version','hostParticipantId','spotlightedParticipantId','endedAt'], 'sessionId'), participant: publicParticipant };
          const responseBody = { success: true as const, message: 'Request completed.', data }, responseId = randomUUID();
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            if (!await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') })) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          return { response: new CommittedResponse(200, responseBody), fresh: true };
        });
        if (result.fresh) { this.logger.log({ event: 'departure_committed' }); void this.cleanup.reconcile(); }
        return result.response;
      } catch (failure: unknown) {
        this.logger.warn({ event: 'departure_rejected', reason: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
        if (failure instanceof QueryFailedError) {
          const driver: unknown = failure.driverError;
          const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
          if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
          if (errno === 1062) throw new ConflictException(safeMessage);
        }
        if (failure instanceof HttpException) throw failure;
        throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
}
