import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { bool, date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { ContentShares, IdempotencyRecords, MediaPreferences, MutationResponses, Participants, Principals, Sessions, ViewPreferences, VirtualBackgrounds } from './session.entities';
import type { SessionIdentity } from './session-auth.guard';
import type { PreferencePatchDto } from './preferences.dto';

function hash(value: string): string { return createHash('sha256').update(value).digest('hex'); }
function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(Reflect.get(value, k))).join(',') + '}';
}
function storedEnvelope(value: unknown): { success: true; message: string; data: DbRow } {
  if (!value || typeof value !== 'object' || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string'
    || !('data' in value) || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
  return { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) };
}

@Injectable()
export class PreferencesService {
  private readonly logger = new Logger('PreferenceSecurity');
  private readonly limits = new Map<string, { expires: number; calls: number }>();
  private active = 0;
  private global = { expires: 0, calls: 0 };
  constructor(private readonly database: DataSource) {}

  async update(id: string, participantId: string, key: string | undefined, body: PreferencePatchDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || !uuidPattern.test(participantId) || !key?.trim() || key.length > 256) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) { this.logger.warn({ event: 'preference_scope_rejected' }); throw new ForbiddenException(safeMessage); }
    const time = Date.now();
    for (const [k, value] of this.limits) if (value.expires <= time) this.limits.delete(k);
    if (this.global.expires <= time) this.global = { expires: time + 60_000, calls: 0 };
    const limitKey = hash(identity.principalId + ':' + id);
    const limit = this.limits.get(limitKey) ?? { expires: time + 60_000, calls: 0 };
    if ((!this.limits.has(limitKey) && this.limits.size >= 10_000) || ++limit.calls > 60 || ++this.global.calls > 600 || this.active >= 20) {
      this.logger.warn({ event: 'preference_rate_limit' }); throw new ServiceUnavailableException(safeMessage);
    }
    this.limits.set(limitKey, limit);
    const decoded: unknown = JSON.parse(JSON.stringify(body));
    const payloadHash = hash(canonical({ method: 'PATCH', path: `/api/v1/sessions/${id}/participants/${participantId}/preferences`, body: decoded }));
    const keyHash = Buffer.from(hash(key), 'hex'); const operation = 'preferences.update';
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
            const participant = await internalQuery(manager, Participants).where('r.id = :participantId AND r.sessionId = :id AND r.principalId = :principalId AND r.status = :status', { participantId, id, principalId: identity.principalId, status: 'JOINED' }).getOne();
            if (!participant) throw new ForbiddenException(safeMessage);
            if (str(session, 'status') === 'ENDED') throw new UnprocessableEntityException(safeMessage);
            const media = await internalQuery(manager, MediaPreferences).where('r.participantId = :participantId', { participantId }).getOne();
            const view = await internalQuery(manager, ViewPreferences).where('r.participantId = :participantId AND r.sessionId = :id', { participantId, id }).getOne();
            if (!media || !view) throw new ServiceUnavailableException(safeMessage);
            const mediaPatch: DbRow = { updatedAt: now }; const viewPatch: DbRow = { updatedAt: now };
            for (const field of ['microphoneDeviceId', 'cameraDeviceId', 'speakerDeviceId'] as const) {
              const value = body[field];
              if (value === undefined) continue;
              if (value !== null && !value.trim()) throw new UnprocessableEntityException(safeMessage);
              mediaPatch[field] = value;
            }
            if (body.virtualBackgroundId !== undefined) {
              if (body.virtualBackgroundId !== null) {
                const background = uuidPattern.test(body.virtualBackgroundId) ? await internalQuery(manager, VirtualBackgrounds).where('r.id = :backgroundId AND r.active = :active', { backgroundId: body.virtualBackgroundId, active: true }).getOne() : null;
                if (!background) throw new UnprocessableEntityException(safeMessage);
              }
              mediaPatch.virtualBackgroundId = body.virtualBackgroundId;
            }
            if (body.layout !== undefined) {
              if (body.layout === 'PRESENTER' && !await internalQuery(manager, ContentShares).where('r.sessionId = :id AND r.status = :status', { id, status: 'ACTIVE' }).getOne()) throw new UnprocessableEntityException(safeMessage);
              viewPatch.layout = body.layout;
            }
            if (body.focusedParticipantId !== undefined) {
              if (body.focusedParticipantId !== null && (!uuidPattern.test(body.focusedParticipantId) || !await internalQuery(manager, Participants).where('r.id = :target AND r.sessionId = :id AND r.status = :status', { target: body.focusedParticipantId, id, status: 'JOINED' }).getOne())) throw new UnprocessableEntityException(safeMessage);
              viewPatch.focusedParticipantId = body.focusedParticipantId;
            }
            const pip = body.pictureInPicture ?? bool(view, 'pictureInPicture');
            if (body.pictureInPicture !== undefined) viewPatch.pictureInPicture = body.pictureInPicture;
            if (pip) viewPatch.sidePanel = null;
            else if (body.sidePanel !== undefined) viewPatch.sidePanel = body.sidePanel;
            const version = integer(session, 'version'); if (version >= 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
            if (previous) {
              await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
              if (await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') }) === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
            }
            await manager.getRepository(MediaPreferences).update({ id: str(media, 'id'), participantId }, mediaPatch);
            await manager.getRepository(ViewPreferences).update({ id: str(view, 'id'), participantId, sessionId: id }, viewPatch);
            await manager.getRepository(Sessions).update(id, { version: version + 1 });
            const nextView = { ...view, ...viewPatch };
            const publicView = publicRow(nextView, ['participantId', 'layout', 'focusedParticipantId', 'sidePanel', 'pictureInPicture', 'updatedAt']); publicView.pictureInPicture = bool(nextView, 'pictureInPicture');
            const data: DbRow = { media: publicRow({ ...media, ...mediaPatch }, ['participantId', 'microphoneDeviceId', 'cameraDeviceId', 'speakerDeviceId', 'virtualBackgroundId', 'updatedAt']), view: publicView, sessionVersion: version + 1 };
            const responseBody = { success: true as const, message: 'Request completed.', data }; const responseId = randomUUID();
            await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 200, responseBody, createdAt: now });
            await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation, idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
            this.logger.log({ event: 'preference_update', outcome: 'committed' });
            return new CommittedResponse(200, responseBody);
          });
        } catch (failure: unknown) {
          if (failure instanceof QueryFailedError) {
            const driver: unknown = failure.driverError; const errno = driver && typeof driver === 'object' && 'errno' in driver ? driver.errno : undefined;
            if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
            this.logger.warn({ event: 'preference_transaction_rejected', kind: errno === 1062 ? 'constraint' : 'infrastructure' });
            if (errno === 1062) throw new ConflictException(safeMessage);
            throw new ServiceUnavailableException(safeMessage);
          }
          this.logger.warn({ event: 'preference_command_rejected', kind: failure instanceof HttpException ? 'access_or_business' : 'infrastructure' });
          if (failure instanceof HttpException) throw failure;
          throw new ServiceUnavailableException(safeMessage);
        }
      }
      throw new ServiceUnavailableException(safeMessage);
    } finally { this.active--; }
  }
}
