import { BadRequestException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { integer, safeMessage, str, uuidPattern } from '../sessions/session-data';
import type { SessionIdentity } from '../sessions/session-auth.guard';
import { LiveStreams, Participants, Sessions } from '../sessions/session.entities';

export interface ViewerSession {
  sessionId: string;
  participantId: string;
  viewerRole: 'VIEWER' | 'STAGE_PARTICIPANT';
  streamStatus: 'READY' | 'STARTING' | 'LIVE' | 'ENDED';
  streamVersion: number;
  sessionVersion: number;
  canPlayMedia: boolean;
  canPublishMedia: boolean;
  initialAudioMuted: true;
}

@Injectable()
export class ViewerService {
  private readonly logger = new Logger('ViewerSecurity');
  private readonly windows = new Map<string, { started: number; count: number }>();
  constructor(private readonly db: DataSource) {}

  private limit(identity: SessionIdentity): void {
    const now = Date.now();
    for (const [key, entry] of this.windows) if (now - entry.started >= 60_000) this.windows.delete(key);
    const key = `${identity.principalId}:${identity.sessionId}`;
    let window = this.windows.get(key);
    if (!window) {
      if (this.windows.size >= 10_000) {
        this.logger.warn({ event: 'viewer_rate_limit', outcome: 'capacity_rejected' });
        throw new ServiceUnavailableException(safeMessage);
      }
      window = { started: now, count: 0 };
      this.windows.set(key, window);
    }
    if (++window.count > 120) {
      this.logger.warn({ event: 'viewer_rate_limit', outcome: 'rejected' });
      throw new ServiceUnavailableException(safeMessage);
    }
  }

  async view(sessionId: string, identity: SessionIdentity | undefined): Promise<ViewerSession> {
    if (!uuidPattern.test(sessionId)) throw new BadRequestException(safeMessage);
    if (!identity || identity.sessionId !== sessionId) {
      this.logger.warn({ event: 'viewer_scope_rejected', outcome: 'rejected' });
      throw new ForbiddenException(safeMessage);
    }
    this.limit(identity);
    try {
      // One repeatable-read snapshot; this operation never mutates domain rows or versions.
      return await this.db.transaction('REPEATABLE READ', async (manager) => {
        const session = await manager.getRepository(Sessions).createQueryBuilder('s')
          .select(['s.id', 's.kind', 's.status', 's.version']).where('s.id = :id', { id: sessionId }).getOne();
        if (!session) throw new NotFoundException(safeMessage);
        const participant = await manager.getRepository(Participants).createQueryBuilder('p')
          .select(['p.id', 'p.role']).where('p.sessionId = :sid AND p.principalId = :pid AND p.status = :joined',
            { sid: sessionId, pid: identity.principalId, joined: 'JOINED' }).getOne();
        const role = participant ? str(participant, 'role') : undefined;
        if (!participant || (role !== 'VIEWER' && role !== 'STAGE_PARTICIPANT')
          || str(session, 'kind') !== 'LIVE_STREAM' || str(session, 'status') === 'ENDED') {
          this.logger.warn({ event: 'viewer_membership_rejected', outcome: 'rejected' });
          throw new ForbiddenException(safeMessage);
        }
        const stream = await manager.getRepository(LiveStreams).createQueryBuilder('l')
          .select(['l.id', 'l.status', 'l.version']).where('l.sessionId = :sid', { sid: sessionId }).getOne();
        if (!stream) throw new NotFoundException(safeMessage);
        const status = str(stream, 'status');
        if (status !== 'READY' && status !== 'STARTING' && status !== 'LIVE' && status !== 'ENDED') throw new ServiceUnavailableException(safeMessage);
        return { sessionId, participantId: str(participant, 'id'), viewerRole: role, streamStatus: status,
          streamVersion: integer(stream, 'version'), sessionVersion: integer(session, 'version'),
          canPlayMedia: status === 'LIVE', canPublishMedia: status === 'LIVE' && role === 'STAGE_PARTICIPANT', initialAudioMuted: true };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      this.logger.warn({ event: 'viewer_resource_unavailable', outcome: 'rejected' });
      throw new ServiceUnavailableException(safeMessage);
    }
  }
}
