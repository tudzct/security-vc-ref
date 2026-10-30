import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnprocessableEntityException, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from '../sessions/session-data';
import type { SessionIdentity } from '../sessions/session-auth.guard';
import { ContentShares, IdempotencyRecords, LiveStreams, MutationResponses, Participants, Recordings, Sessions, StageRequests } from '../sessions/session.entities';
import { ProviderObserver } from './provider-observer';
import { StreamStartJobs } from './stream-job.entity';
import { StreamStopJobs } from './stream-stop-job.entity';
import type { StreamCommandDto } from './stream.dto';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const streamFields = ['sessionId', 'status', 'version', 'startedAt', 'endedAt'] as const;
const sessionFields = ['kind', 'status', 'version', 'hostParticipantId', 'spotlightedParticipantId', 'endedAt'] as const;
function next(row: DbRow): number { const value = integer(row, 'version') + 1; if (value > 2147483647) throw new ServiceUnavailableException(safeMessage); return value; }
// MySQL JSON may reorder members; emit the same deterministic envelope on first dispatch and replay.
function canonicalData(data: DbRow): DbRow {
  return Object.fromEntries(Object.entries(data).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, value]) => [key,
    value && typeof value === 'object' && !Array.isArray(value) ? canonicalData(Object.fromEntries(Object.entries(value))) : value,
  ]));
}
@Injectable()
export class StreamStopsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('StreamStopSecurity');
  private readonly limits = new Map<string, { at: number; count: number }>();
  private timer?: ReturnType<typeof setTimeout>;
  private destroyed = false;
  constructor(private readonly database: DataSource, private readonly provider: ProviderObserver) {}
  onModuleInit(): void { this.schedule(); }
  onModuleDestroy(): void { this.destroyed = true; clearTimeout(this.timer); }
  private schedule(): void { if (!this.destroyed) this.timer = setTimeout(() => { void this.cleanup().finally(() => this.schedule()); }, 1000); }
  async stop(id: string, key: string | undefined, body: StreamCommandDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || !key?.trim()) throw new BadRequestException(safeMessage);
    if (!identity || identity.sessionId !== id) throw new ForbiddenException(safeMessage);
    const nowMs = Date.now();
    for (const [k, value] of this.limits) if (nowMs - value.at >= 60000) this.limits.delete(k);
    const bucket = digest(identity.principalId + ':' + id);
    const limit = this.limits.get(bucket) ?? { at: nowMs, count: 0 };
    if (++limit.count > 10 || (!this.limits.has(bucket) && this.limits.size >= 10000)) { this.logger.warn({ event: 'stream_stop_rate_limit' }); throw new ServiceUnavailableException(safeMessage); }
    this.limits.set(bucket, limit);
    const payloadHash = digest(JSON.stringify({ body: { action: body.action, expectedVersion: body.expectedVersion }, method: 'POST', path: `/api/v1/sessions/${id}/live-stream/commands` }));
    for (let attempt = 0; attempt < 3; attempt++) {
      try { return await this.database.transaction('SERIALIZABLE', async (manager) => {
        const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
        if (!session) throw new NotFoundException(safeMessage);
        const member = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
        if (!member || str(member, 'role') !== 'HOST') { this.logger.warn({ event: 'stream_stop_host_rejected' }); throw new ForbiddenException(safeMessage); }
        const keyHash = Buffer.from(digest(key), 'hex');
        const previous = await internalQuery(manager, IdempotencyRecords).where('r.principalId = :principalId AND r.sessionId = :sessionId AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { ...identity, operation: 'stream.stop', keyHash }).getOne();
        const now = new Date();
        if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
        if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
          if (str(previous, 'payloadHash') !== payloadHash) { this.logger.warn({ event: 'stream_stop_replay_conflict' }); throw new ConflictException(safeMessage); }
          const stored = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
          const envelope: unknown = stored?.responseBody;
          if (!stored || !envelope || typeof envelope !== 'object' || !('success' in envelope) || envelope.success !== true || !('message' in envelope) || typeof envelope.message !== 'string' || !('data' in envelope) || !envelope.data || typeof envelope.data !== 'object' || Array.isArray(envelope.data)) throw new ServiceUnavailableException(safeMessage);
          return new CommittedResponse(200, { success: true, message: envelope.message, data: canonicalData(Object.fromEntries(Object.entries(envelope.data))) });
        }
        if (body.action !== 'STOP' || str(session, 'kind') !== 'LIVE_STREAM' || str(session, 'status') !== 'LIVE') throw new UnprocessableEntityException(safeMessage);
        const stream = await internalQuery(manager, LiveStreams).where('r.sessionId = :id', { id }).setLock('pessimistic_write').getOne();
        if (!stream) throw new NotFoundException(safeMessage);
        if (integer(stream, 'version') !== body.expectedVersion) { this.logger.warn({ event: 'stream_stop_version_conflict' }); throw new ConflictException(safeMessage); }
        if (!['LIVE', 'STARTING'].includes(str(stream, 'status'))) throw new UnprocessableEntityException(safeMessage);
        if (previous) { await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id')); if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference')); }
        const stages = await internalQuery(manager, Participants).where('r.sessionId = :id AND r.role = :role', { id, role: 'STAGE_PARTICIPANT' }).orderBy('r.id', 'ASC').setLock('pessimistic_write').getMany();
        const shares = await internalQuery(manager, ContentShares).where('r.sessionId = :id AND r.status = :status', { id, status: 'ACTIVE' }).orderBy('r.id', 'ASC').setLock('pessimistic_write').getMany();
        const requests = await internalQuery(manager, StageRequests).where('r.sessionId = :id AND r.status = :status', { id, status: 'PENDING' }).orderBy('r.id', 'ASC').setLock('pessimistic_write').getMany();
        const recordings = await internalQuery(manager, Recordings).where('r.sessionId = :id AND r.status IN (:...statuses)', { id, statuses: ['STARTING', 'RECORDING'] }).orderBy('r.id', 'ASC').setLock('pessimistic_write').getMany();
        for (const row of stages) await manager.getRepository(Participants).update(str(row, 'id'), { role: 'VIEWER', microphoneEnabled: false, cameraEnabled: false, version: next(row) });
        for (const row of shares) await manager.getRepository(ContentShares).update(str(row, 'id'), { status: 'STOPPED', stoppedAt: now, version: next(row) });
        for (const row of requests) await manager.getRepository(StageRequests).update(str(row, 'id'), { status: 'CANCELLED', decidedAt: now, version: next(row) });
        for (const row of recordings) await manager.getRepository(Recordings).update(str(row, 'id'), { status: 'STOPPED', stoppedAt: now, version: next(row) });
        const version = next(stream); Object.assign(stream, { status: 'ENDED', endedAt: now, version }); Object.assign(session, { version: next(session) });
        await manager.getRepository(LiveStreams).update(str(stream, 'id'), { status: 'ENDED', endedAt: now, version });
        await manager.getRepository(Sessions).update(id, { version: session.version });
        await manager.getRepository(StreamStartJobs).update({ liveStreamId: str(stream, 'id'), status: 'PENDING' }, { status: 'STALE', completedAt: now, updatedAt: now });
        await manager.getRepository(StreamStopJobs).insert({ id: randomUUID(), liveStreamId: str(stream, 'id'), stoppedVersion: version, status: 'PENDING', nextAttemptAt: now, createdAt: now, updatedAt: now, completedAt: null });
        const envelope = { success: true as const, message: 'Request completed.', data: canonicalData({ stream: publicRow(stream, streamFields, 'streamId'), session: publicRow(session, sessionFields, 'sessionId') }) };
        const responseId = randomUUID();
        await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody: envelope, createdAt: now });
        await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation: 'stream.stop', idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86400000) });
        this.logger.log({ event: 'stream_stop_authorized' });
        return new CommittedResponse(200, envelope);
      }); } catch (error: unknown) {
        if (error instanceof QueryFailedError) { const driver: unknown = error.driverError; const errno = driver && typeof driver === 'object' && 'errno' in driver ? Number(driver.errno) : 0; if ([1213, 1205].includes(errno) && attempt < 2) continue; this.logger.warn({ event: 'stream_stop_transaction_rejected' }); throw new ServiceUnavailableException(safeMessage); }
        if (error instanceof HttpException) throw error;
        throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
  private async cleanup(): Promise<void> {
    try {
      const jobs = await internalQuery(this.database.manager, StreamStopJobs).where('r.status = :status AND r.nextAttemptAt <= :now', { status: 'PENDING', now: new Date() }).orderBy('r.nextAttemptAt', 'ASC').take(10).getMany();
      for (const job of jobs) {
        if (this.destroyed) break;
        const stream = await internalQuery(this.database.manager, LiveStreams).where('r.id = :id', { id: str(job, 'liveStreamId') }).getOne();
        if (!stream || str(stream, 'status') !== 'ENDED' || integer(stream, 'version') !== integer(job, 'stoppedVersion')) continue;
        let stopped = false;
        try { stopped = await this.provider.stop(str(job, 'id'), str(stream, 'sessionId'), str(stream, 'id'), integer(job, 'stoppedVersion')); } catch { this.logger.warn({ event: 'stream_stop_provider_unavailable' }); }
        // Wait out the inherited 10-second WebRTC admission handshake before final absence evidence.
        const done = stopped && Date.now() - date(job, 'createdAt').getTime() >= 15000;
        const now = new Date();
        await this.database.getRepository(StreamStopJobs).update({ id: str(job, 'id'), status: 'PENDING' }, { status: done ? 'DONE' : 'PENDING', nextAttemptAt: new Date(now.getTime() + 5000), updatedAt: now, completedAt: done ? now : null });
        if (done) this.logger.log({ event: 'stream_stop_media_terminated' });
      }
    } catch { this.logger.warn({ event: 'stream_stop_worker_unavailable' }); }
  }
}
