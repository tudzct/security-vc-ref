import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { ContentShares, IdempotencyRecords, MutationResponses, Principals, Sessions } from '../sessions/session.entities';
import { date, integer, internalQuery, publicRow, safeMessage, str, type DbRow } from '../sessions/session-data';
import type { SessionIdentity } from '../sessions/session-auth.guard';
import { ProviderObserver } from '../streams/provider-observer';
import { ContentCommandDto } from './content.dto';
import { ContentSources } from './content-source.service';
const digest = (v: string) => createHash('sha256').update(v).digest('hex');
const fields = ['sessionId', 'ownerParticipantId', 'kind', 'status', 'sourceReference', 'version', 'startedAt', 'stoppedAt'] as const;
@Injectable()
export class ContentService {
  private readonly logger = new Logger('ContentSecurity');
  constructor(private readonly db: DataSource, private readonly sources: ContentSources, private readonly provider: ProviderObserver) {}
  async command(id: string, key: string | undefined, dto: ContentCommandDto, access: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.sources.identity(id, access);
    if (typeof key !== 'string' || !key.trim() || Buffer.byteLength(key) > 2048 || (dto.expectedVersion !== undefined && dto.expectedVersion !== null && !Number.isSafeInteger(dto.expectedVersion))) throw new BadRequestException(safeMessage);
    const body = { action: dto.action, ...(dto.kind !== undefined ? { kind: dto.kind } : {}), ...(dto.sourceReference !== undefined ? { sourceReference: dto.sourceReference } : {}), ...(dto.expectedVersion !== undefined ? { expectedVersion: dto.expectedVersion } : {}) };
    const operation = 'content.control', keyHash = Buffer.from(digest(key), 'hex'), payloadHash = digest(JSON.stringify({ method: 'POST', path: `/api/v1/sessions/${id}/content-share/commands`, body }));
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.db.transaction('SERIALIZABLE', async manager => {
          const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
          if (!session) throw new NotFoundException(safeMessage);
          if (!await internalQuery(manager, Principals).where('r.id = :principalId', identity).getOne()) throw new ForbiddenException(safeMessage);
          const previous = await internalQuery(manager, IdempotencyRecords).where('r.principalId = :principalId AND r.sessionId = :sessionId AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { ...identity, operation, keyHash }).getOne();
          const now = new Date();
          if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
          if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
            if (str(previous, 'payloadHash') !== payloadHash) throw new ConflictException(safeMessage);
            const saved = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
            const value: unknown = saved?.responseBody;
            if (!saved || integer(saved, 'httpStatus') !== 200 || !value || typeof value !== 'object' || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string' || !('data' in value) || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
            this.logger.log({ event: 'content_command_replayed' });
            return new CommittedResponse(200, { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) });
          }
          const member = await this.sources.member(manager, identity);
          if (str(session, 'status') === 'ENDED') throw new UnprocessableEntityException(safeMessage);
          const revision = integer(session, 'version');
          if (revision >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
          const active = await internalQuery(manager, ContentShares).where('r.sessionId = :id AND r.status = :status', { id, status: 'ACTIVE' }).setLock('pessimistic_write').getOne();
          let result: DbRow;
          if (dto.action === 'START') {
            if (str(session, 'status') !== 'LIVE' || dto.expectedVersion != null || !dto.kind || !dto.sourceReference?.trim() || (str(session, 'kind') === 'LIVE_STREAM' && str(member, 'role') === 'VIEWER')) throw new UnprocessableEntityException(safeMessage);
            if (active) throw new ConflictException(safeMessage);
            await this.sources.selected(dto.sourceReference, dto.kind, identity, manager);
            result = { id: randomUUID(), sessionId: id, ownerParticipantId: str(member, 'id'), kind: dto.kind, sourceReference: dto.sourceReference, status: 'ACTIVE', version: 1, startedAt: now, stoppedAt: null };
            await manager.getRepository(ContentShares).insert(result);
          } else {
            if (!active || dto.expectedVersion !== integer(active, 'version')) throw new ConflictException(safeMessage);
            if (str(active, 'ownerParticipantId') !== str(member, 'id') && str(member, 'role') !== 'HOST') throw new ForbiddenException(safeMessage);
            if (integer(active, 'version') >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
            if (str(active, 'kind') === 'SCREEN' && !await this.provider.stop(randomUUID(), id, str(active, 'id'), integer(active, 'version'), `sessions/${id}/shares/${str(active, 'id')}/${str(active, 'sourceReference')}`)) throw new ServiceUnavailableException(safeMessage);
            result = { ...active, status: 'STOPPED', version: integer(active, 'version') + 1, stoppedAt: now };
            await manager.getRepository(ContentShares).update(str(active, 'id'), { status: 'STOPPED', version: result.version, stoppedAt: now });
          }
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            if (!await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') })) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          await manager.getRepository(Sessions).update(id, { version: revision + 1 });
          const envelope = { success: true as const, message: 'Request completed.', data: { share: publicRow(result, fields, 'shareId'), sessionVersion: revision + 1 } };
          const responseId = randomUUID();
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody: envelope, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          this.logger.log({ event: 'content_command_committed', action: dto.action });
          return new CommittedResponse(200, envelope);
        });
      } catch (failure: unknown) {
        this.logger.warn({ event: 'content_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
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
  async media(identity: SessionIdentity, path: string, publish: boolean): Promise<void> {
    const parts = /^sessions\/([0-9a-f-]{36})\/shares\/([0-9a-f-]{36})\/([0-9a-f]{64})$/.exec(path);
    if (!parts || parts[1] !== identity.sessionId) throw new ForbiddenException(safeMessage);
    await this.db.transaction('READ COMMITTED', async manager => {
      const session = await internalQuery(manager, Sessions).where('r.id = :id', { id: parts[1] }).setLock('pessimistic_read').getOne();
      const member = await this.sources.member(manager, identity);
      const share = await internalQuery(manager, ContentShares).where('r.sessionId = :sessionId AND r.id = :shareId AND r.sourceReference = :ref AND r.status = :status AND r.kind = :kind', { sessionId: parts[1], shareId: parts[2], ref: parts[3], status: 'ACTIVE', kind: 'SCREEN' }).getOne();
      if (!session || str(session, 'status') !== 'LIVE' || !share || (publish && str(share, 'ownerParticipantId') !== str(member, 'id'))) throw new ForbiddenException(safeMessage);
    });
  }
}
