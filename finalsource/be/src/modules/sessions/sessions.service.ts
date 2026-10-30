import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { JoinDto } from './join.dto';
import type { SessionIdentity } from './session-auth.guard';
import { bool, date, integer, internalQuery, nullableString, publicRow, safeMessage, str, uuidPattern, type DbRow } from './session-data';
import { ContentShares, IdempotencyRecords, LiveStreams, MediaPreferences, MutationResponses, Participants, Principals, ReactionEvents, Recordings, Sessions, StageRequests, ViewPreferences, VirtualBackgrounds } from './session.entities';

const participantFields = ['sessionId', 'displayName', 'role', 'status', 'microphoneEnabled', 'cameraEnabled', 'version', 'joinedAt', 'leftAt'] as const;
const sessionFields = ['kind', 'status', 'version', 'hostParticipantId', 'spotlightedParticipantId', 'endedAt'] as const;
const mediaFields = ['participantId', 'microphoneDeviceId', 'cameraDeviceId', 'speakerDeviceId', 'virtualBackgroundId', 'updatedAt'] as const;
const viewFields = ['participantId', 'layout', 'focusedParticipantId', 'sidePanel', 'pictureInPicture', 'updatedAt'] as const;
const streamFields = ['sessionId', 'status', 'version', 'startedAt', 'endedAt'] as const;
const message = 'Request completed.';
function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map((key) => JSON.stringify(key) + ':' + canonical(Reflect.get(value, key))).join(',') + '}';
}
function hash(value: string): string { return createHash('sha256').update(value).digest('hex'); }
function originalResponse(value: unknown): { success: true; message: string; data: DbRow } {
  if (typeof value !== 'object' || value === null || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string'
    || !('data' in value) || typeof value.data !== 'object' || value.data === null || Array.isArray(value.data)) throw new ServiceUnavailableException(safeMessage);
  return { success: true, message: value.message, data: Object.fromEntries(Object.entries(value.data)) };
}

@Injectable()
export class SessionsService {
  private readonly logger = new Logger('SessionSecurity');
  private readonly limits = new Map<string, { expires: number; calls: number }>();
  private readonly participantBudget = { expires: 0, calls: 0, active: 0 };
  constructor(private readonly database: DataSource, private readonly config: ConfigService) {}

  private authorize(id: string, identity: SessionIdentity | undefined, operation: string): SessionIdentity {
    if (!uuidPattern.test(id)) throw new BadRequestException(safeMessage);
    if (!identity) throw new UnauthorizedException(safeMessage);
    if (identity.sessionId !== id) {
      this.logger.warn({ event: 'session_scope_rejected', operation });
      throw new ForbiddenException(safeMessage);
    }
    const now = Date.now();
    for (const [key, entry] of this.limits) if (entry.expires <= now) this.limits.delete(key);
    const key = hash(identity.principalId + ':' + id + ':' + operation);
    const entry = this.limits.get(key) ?? { expires: now + 60_000, calls: 0 };
    if (!this.limits.has(key) && this.limits.size >= 10_000 || ++entry.calls > (operation === 'join' ? 30 : 120)) {
      this.logger.warn({ event: 'session_rate_limit', operation });
      throw new ServiceUnavailableException(safeMessage);
    }
    this.limits.set(key, entry);
    return identity;
  }

  async join(id: string, key: string | undefined, body: JoinDto, context: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.authorize(id, context, 'join');
    if (!key?.trim()) throw new BadRequestException(safeMessage);
    const name = body.displayName.trim();
    const payloadHash = hash(canonical({ method: 'POST', path: `/api/v1/sessions/${id}/participants`, body }));
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.database.transaction('SERIALIZABLE', async (manager) => {
          const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_write').getOne();
          if (!session) throw new NotFoundException(safeMessage);
          const principal = await internalQuery(manager, Principals).where('r.id = :principalId', identity).getOne();
          if (!principal) throw new ForbiddenException(safeMessage);
          const keyHash = Buffer.from(hash(key), 'hex');
          const receiptQuery = internalQuery(manager, IdempotencyRecords).where('r.principalId = :principalId AND r.sessionId = :sessionId AND r.operation = :operation AND r.idempotencyKeyHash = :keyHash', { ...identity, operation: 'session.join', keyHash });
          const previous = await receiptQuery.getOne();
          const now = new Date();
          if (previous && date(previous, 'expiresAt').getTime() > now.getTime()) {
            if (str(previous, 'idempotencyKey') !== key || str(previous, 'payloadHash') !== payloadHash) {
              this.logger.warn({ event: 'join_replay_conflict' });
              throw new ConflictException(safeMessage);
            }
            const stored = await internalQuery(manager, MutationResponses).where('r.id = :id', { id: str(previous, 'responseReference') }).getOne();
            if (!stored) throw new ServiceUnavailableException(safeMessage);
            return new CommittedResponse(integer(stored, 'httpStatus'), originalResponse(stored.responseBody));
          }
          // Collision handling applies to expired records too: never replace another full key.
          if (previous && str(previous, 'idempotencyKey') !== key) throw new ConflictException(safeMessage);
          if (previous) {
            await manager.getRepository(IdempotencyRecords).delete(str(previous, 'id'));
            const references = await manager.getRepository(IdempotencyRecords).countBy({ responseReference: str(previous, 'responseReference') });
            if (references === 0) await manager.getRepository(MutationResponses).delete(str(previous, 'responseReference'));
          }
          if ([...name].length < 1 || [...name].length > 50) {
            this.logger.warn({ event: 'join_validation_rejected' });
            throw new UnprocessableEntityException(safeMessage);
          }
          if (str(session, 'status') === 'ENDED') throw new UnprocessableEntityException(safeMessage);
          const members = await internalQuery(manager, Participants).where('r.sessionId = :id AND r.status = :status', { id, status: 'JOINED' }).getMany();
          if (members.some((p) => str(p, 'principalId') === identity.principalId)) throw new ConflictException(safeMessage);
          const kind = str(session, 'kind');
          if (members.length >= (kind === 'VIDEO_CONFERENCE' ? 100 : 1000)) throw new ConflictException(safeMessage);
          const role = str(session, 'designatedHostPrincipalId') === identity.principalId ? 'HOST' : kind === 'LIVE_STREAM' ? 'VIEWER' : 'BROADCASTER';
          if (kind === 'LIVE_STREAM' && role !== 'VIEWER' && members.filter((p) => str(p, 'role') !== 'VIEWER').length >= 10) throw new ConflictException(safeMessage);
          if (body.virtualBackgroundId) {
            const background = await internalQuery(manager, VirtualBackgrounds).where('r.id = :id AND r.active = :active', { id: body.virtualBackgroundId, active: true }).getOne();
            if (!background) throw new UnprocessableEntityException(safeMessage);
          }
          const participant: DbRow = { id: randomUUID(), sessionId: id, principalId: identity.principalId, userId: nullableString(principal, 'userId'), displayName: name, role, status: 'JOINED', microphoneEnabled: role !== 'VIEWER' && body.microphoneEnabled, cameraEnabled: role !== 'VIEWER' && body.cameraEnabled, version: 1, joinedAt: now, leftAt: null };
          const participantId = str(participant, 'id');
          const media: DbRow = { id: randomUUID(), participantId, microphoneDeviceId: body.microphoneDeviceId ?? null, cameraDeviceId: body.cameraDeviceId ?? null, speakerDeviceId: body.speakerDeviceId ?? null, virtualBackgroundId: body.virtualBackgroundId ?? null, updatedAt: now };
          const view: DbRow = { id: randomUUID(), sessionId: id, participantId, layout: 'EQUAL_PROMINENCE', focusedParticipantId: null, sidePanel: null, pictureInPicture: false, updatedAt: now };
          await manager.getRepository(Participants).insert(participant);
          await manager.getRepository(MediaPreferences).insert(media);
          await manager.getRepository(ViewPreferences).insert(view);
          const version = integer(session, 'version') + 1;
          if (!Number.isSafeInteger(version) || version > 2_147_483_647) throw new ServiceUnavailableException(safeMessage);
          const patch: DbRow = { version, ...(role === 'HOST' ? { hostParticipantId: participantId, status: 'LIVE' } : {}) };
          await manager.getRepository(Sessions).update(id, patch);
          Object.assign(session, patch);
          const stream = await internalQuery(manager, LiveStreams).where('r.sessionId = :id', { id }).getOne();
          if (kind === 'LIVE_STREAM' && !stream) throw new ServiceUnavailableException(safeMessage);
          const data: DbRow = { participant: this.participant(participant), session: publicRow(session, sessionFields, 'sessionId'), stream: stream ? publicRow(stream, streamFields, 'streamId') : null, media: publicRow(media, mediaFields), view: publicRow(view, viewFields) };
          const responseBody = { success: true as const, message, data };
          const responseId = randomUUID();
          await manager.getRepository(MutationResponses).insert({ id: responseId, httpStatus: 201, responseBody, createdAt: now });
          await manager.getRepository(IdempotencyRecords).insert({ id: randomUUID(), principalId: identity.principalId, sessionId: id, operation: 'session.join', idempotencyKey: key, idempotencyKeyHash: keyHash, payloadHash, responseReference: responseId, completedAt: now, expiresAt: new Date(now.getTime() + 86_400_000) });
          return new CommittedResponse(201, responseBody);
        });
      } catch (failure: unknown) {
        if (failure instanceof QueryFailedError) {
          const driver: unknown = failure.driverError;
          const errno = typeof driver === 'object' && driver !== null && 'errno' in driver ? driver.errno : undefined;
          if ((errno === 1213 || errno === 1205) && attempt < 2) continue;
          this.logger.warn({ event: 'join_transaction_rejected', kind: errno === 1062 || errno === 1644 ? 'constraint' : 'infrastructure' });
          if (errno === 1062 || errno === 1644) throw new ConflictException(safeMessage);
          throw new ServiceUnavailableException(safeMessage);
        }
        throw failure;
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }

  private participant(row: DbRow): DbRow {
    const result = publicRow(row, participantFields, 'participantId');
    result.microphoneEnabled = bool(row, 'microphoneEnabled'); result.cameraEnabled = bool(row, 'cameraEnabled');
    return result;
  }
  private participantCursor(sessionId: string, row: DbRow): string {
    const payload = Buffer.from(JSON.stringify({ v: 1, sessionId, collection: 'participants', joinedAt: date(row, 'joinedAt').toISOString(), id: str(row, 'id') })).toString('base64url');
    return payload + '.' + createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('participants-cursor:' + payload).digest('base64url');
  }

  private participantPosition(sessionId: string, cursor: string | undefined): { joinedAt: Date; id: string } | undefined {
    if (cursor === undefined) return undefined;
    try {
      if (cursor.length < 1 || cursor.length > 2048) throw new Error('invalid');
      const parts = cursor.split('.');
      if (parts.length !== 2 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) throw new Error('invalid');
      const [payload, signature] = parts;
      const supplied = Buffer.from(signature, 'base64url');
      const expected = createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('participants-cursor:' + payload).digest();
      if (supplied.toString('base64url') !== signature || supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) throw new Error('invalid');
      const bytes = Buffer.from(payload, 'base64url');
      if (bytes.toString('base64url') !== payload) throw new Error('invalid');
      const decoded: unknown = JSON.parse(bytes.toString('utf8'));
      if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded) || Object.keys(decoded).sort().join(',') !== 'collection,id,joinedAt,sessionId,v'
        || !('v' in decoded) || decoded.v !== 1 || !('sessionId' in decoded) || decoded.sessionId !== sessionId
        || !('collection' in decoded) || decoded.collection !== 'participants' || !('joinedAt' in decoded) || typeof decoded.joinedAt !== 'string'
        || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(decoded.joinedAt)
        || !('id' in decoded) || typeof decoded.id !== 'string' || !uuidPattern.test(decoded.id)) throw new Error('invalid');
      const joinedAt = new Date(decoded.joinedAt);
      if (!Number.isFinite(joinedAt.getTime()) || joinedAt.toISOString() !== decoded.joinedAt) throw new Error('invalid');
      return { joinedAt, id: decoded.id };
    } catch {
      this.logger.warn({ event: 'participant_cursor_rejected' });
      throw new BadRequestException(safeMessage);
    }
  }

  async participants(id: string, pageSize: number, cursor: string | undefined, context: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.authorize(id, context, 'participants');
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) throw new BadRequestException(safeMessage);
    const budget = this.participantBudget;
    const now = Date.now();
    if (budget.expires <= now) { budget.expires = now + 60000; budget.calls = 0; }
    if (++budget.calls > 600 || budget.active >= 16) {
      this.logger.warn({ event: 'participant_global_limit', outcome: 'rejected' });
      throw new ServiceUnavailableException(safeMessage);
    }
    budget.active++;
    try {
      const position = this.participantPosition(id, cursor);
      return await this.database.transaction('REPEATABLE READ', async manager => {
        const session = await manager.getRepository(Sessions).createQueryBuilder('r').select(['r.id', 'r.status']).where('r.id = :id', { id }).getOne();
        if (!session) throw new NotFoundException(safeMessage);
        const self = await manager.getRepository(Participants).createQueryBuilder('r').select('r.id')
          .where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
        if (!self || str(session, 'status') === 'ENDED') {
          this.logger.warn({ event: 'participant_membership_rejected' });
          throw new ForbiddenException(safeMessage);
        }
        const query = manager.getRepository(Participants).createQueryBuilder('r').select(['r.id', ...participantFields.map(field => `r.${field}`)])
          .where('r.sessionId = :id AND r.status = :status', { id, status: 'JOINED' });
        if (position) query.andWhere('(r.joinedAt > :joinedAt OR (r.joinedAt = :joinedAt AND r.id > :participantId))', { joinedAt: position.joinedAt, participantId: position.id });
        const rows = await query.orderBy('r.joinedAt', 'ASC').addOrderBy('r.id', 'ASC').take(pageSize + 1).getMany();
        const page = rows.slice(0, pageSize);
        const last = page.at(-1);
        const data = { items: page.map(row => this.participant(row)), nextCursor: rows.length > pageSize && last ? this.participantCursor(id, last) : null };
        this.logger.log({ event: 'participant_roster_read', outcome: 'accepted', returned: page.length });
        return new CommittedResponse(200, { success: true, message, data });
      });
    } catch (failure: unknown) {
      if (failure instanceof QueryFailedError) {
        this.logger.warn({ event: 'participant_roster_unavailable' });
        throw new ServiceUnavailableException(safeMessage);
      }
      throw failure;
    } finally {
      budget.active--;
    }
  }

  private cursor(sessionId: string, sequence: number): string {
    const payload = Buffer.from(JSON.stringify({ sessionId, collection: 'reactions', sequence })).toString('base64url');
    return payload + '.' + createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('reaction-cursor:' + payload).digest('base64url');
  }
  private cursorSequence(sessionId: string, cursor: string | undefined): number {
    if (cursor === undefined) return 0;
    if (cursor.length > 2048) throw new BadRequestException(safeMessage);
    try {
      const parts = cursor.split('.');
      if (parts.length !== 2) throw new Error('invalid');
      const [payload, signature] = parts;
      const expected = createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update('reaction-cursor:' + payload).digest();
      const supplied = Buffer.from(signature, 'base64url');
      if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new Error('invalid');
      const decoded: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString());
      if (typeof decoded !== 'object' || decoded === null || !('sessionId' in decoded) || decoded.sessionId !== sessionId || !('collection' in decoded) || decoded.collection !== 'reactions'
        || !('sequence' in decoded) || typeof decoded.sequence !== 'number' || !Number.isSafeInteger(decoded.sequence) || decoded.sequence < 0) throw new Error('invalid');
      return decoded.sequence;
    } catch {
      this.logger.warn({ event: 'reaction_cursor_rejected' });
      throw new BadRequestException(safeMessage);
    }
  }
  async state(id: string, cursor: string | undefined, context: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    const identity = this.authorize(id, context, 'state');
    const sequence = this.cursorSequence(id, cursor);
    try {
      return await this.database.transaction('REPEATABLE READ', async (manager: EntityManager) => {
        const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).getOne();
        if (!session) throw new NotFoundException(safeMessage);
        const self = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId', identity).orderBy('r.status', 'ASC').addOrderBy('r.joinedAt', 'DESC').addOrderBy('r.id', 'DESC').getOne();
        if (!self || str(self, 'status') !== 'JOINED' && str(session, 'status') !== 'ENDED') throw new ForbiddenException(safeMessage);
        const participantId = str(self, 'id');
        const media = await internalQuery(manager, MediaPreferences).where('r.participantId = :participantId', { participantId }).getOne();
        const view = await internalQuery(manager, ViewPreferences).where('r.participantId = :participantId', { participantId }).getOne();
        if (!media || !view) throw new ServiceUnavailableException(safeMessage);
        const stream = await internalQuery(manager, LiveStreams).where('r.sessionId = :id', { id }).getOne();
        const recording = await internalQuery(manager, Recordings).where('r.sessionId = :id', { id }).orderBy('r.createdAt','DESC').addOrderBy('r.id','DESC').getOne();
        const share = await internalQuery(manager, ContentShares).where('r.sessionId = :id AND r.status = :status', { id, status: 'ACTIVE' }).getOne();
        const stage = internalQuery(manager, StageRequests).where('r.sessionId = :id', { id });
        if (str(self, 'role') !== 'HOST') stage.andWhere('r.participantId = :participantId', { participantId });
        const requests = await stage.orderBy('r.createdAt','ASC').addOrderBy('r.id','ASC').getMany();
        const reactions = await internalQuery(manager, ReactionEvents).where('r.sessionId = :id AND r.sequence > :sequence', { id, sequence }).orderBy('r.sequence','ASC').take(50).getMany();
        const last = reactions.at(-1);
        const data: DbRow = {
          session: publicRow(session, sessionFields, 'sessionId'), selfParticipant: this.participant(self),
          stream: stream ? publicRow(stream, streamFields, 'streamId') : null,
          recording: recording ? publicRow(recording, ['createdAt','sessionId','startedByParticipantId','status','version','startedAt','stoppedAt'], 'recordingId') : null,
          share: share ? publicRow(share, ['sessionId','ownerParticipantId','kind','status','sourceReference','version','startedAt','stoppedAt'], 'shareId') : null,
          media: publicRow(media, mediaFields), view: { ...publicRow(view, viewFields), pictureInPicture: bool(view, 'pictureInPicture') },
          stageRequests: requests.map((row) => publicRow(row, ['sessionId','participantId','status','version','decidedByParticipantId','createdAt','decidedAt'], 'requestId')),
          reactions: reactions.map((row) => publicRow(row, ['sessionId','participantId','reaction','createdAt','sequence'], 'reactionId')),
          nextReactionCursor: this.cursor(id, last ? integer(last,'sequence') : sequence),
        };
        return new CommittedResponse(200, { success: true, message, data });
      });
    } catch (failure: unknown) {
      if (failure instanceof QueryFailedError) throw new ServiceUnavailableException(safeMessage);
      throw failure;
    }
  }
}
