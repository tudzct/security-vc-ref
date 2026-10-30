import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { ContentShares, Participants, Sessions } from './session.entities';
import { integer, internalQuery, str } from './session-data';
import { ProviderObserver } from '../streams/provider-observer';
/** Persisted STOPPED shares are the restart-safe work list; never stop a whole session. */
@Injectable()
export class DepartureCleanup implements OnModuleDestroy {
  private readonly logger = new Logger('DepartureSecurity');
  private busy = false;
  private stopped = false;
  private cursor = '';
  private sessionCursor = '';
  private readonly completed = new Map<string, number>();
  private readonly timer = setInterval(() => { void this.reconcile(); }, 10_000);
  constructor(private readonly db: DataSource, private readonly provider: ProviderObserver) { this.timer.unref(); }
  onModuleDestroy(): void { this.stopped = true; clearInterval(this.timer); }
  async reconcile(): Promise<void> {
    if (this.busy || this.stopped) return;
    this.busy = true;
    try {
      for (const [key, until] of this.completed) if (until < Date.now()) this.completed.delete(key);
      // ENDED rows are a durable restart work list. No completion flag is needed:
      // periodically revisit terminal sessions to catch late admitted connections.
      const ended = await internalQuery(this.db.manager, Sessions).where('r.status = :status AND r.id > :cursor', { status: 'ENDED', cursor: this.sessionCursor }).orderBy('r.id', 'ASC').take(10).getMany();
      if (!ended.length) this.sessionCursor = '';
      for (const session of ended) {
        this.sessionCursor = str(session, 'id');
        if (this.stopped) break;
        try {
          const ok = await this.provider.stop(randomUUID(), str(session, 'id'), str(session, 'id'), integer(session, 'version'), undefined, true);
          this.logger.log({ event: ok ? 'session_end_media_terminated' : 'session_end_cleanup_pending' });
        } catch { this.logger.warn({ event: 'session_end_cleanup_unavailable', retry: 'next_bounded_batch' }); }
      }
      const rows = await internalQuery(this.db.manager, ContentShares)
        .innerJoin(Participants.options.name, 'p', 'p.id = r.ownerParticipantId AND p.sessionId = r.sessionId AND p.status = :left', { left: 'LEFT' })
        .where('r.status = :status AND r.kind = :kind AND r.id > :cursor', { status: 'STOPPED', kind: 'SCREEN', cursor: this.cursor })
        .orderBy('r.id', 'ASC').take(20).getMany();
      if (!rows.length) this.cursor = '';
      for (const row of rows) {
        this.cursor = str(row, 'id');
        if (this.stopped) break;
        const id = str(row, 'id'), version = integer(row, 'version'), cacheKey = id + ':' + version;
        if (this.completed.has(cacheKey)) continue;
        // Recheck authoritative terminal state before the authenticated exact-path command.
        const current = await internalQuery(this.db.manager, ContentShares).where('r.id = :id AND r.sessionId = :sid AND r.status = :status AND r.version = :version', { id, sid: str(row, 'sessionId'), status: 'STOPPED', version }).getOne();
        if (!current) continue;
        const ref = str(current, 'sourceReference');
        if (!/^[0-9a-f]{64}$/.test(ref)) { this.logger.warn({ event: 'departure_cleanup_rejected', reason: 'binding' }); continue; }
        const ok = await this.provider.stop(randomUUID(), str(current, 'sessionId'), id, version, `sessions/${str(current, 'sessionId')}/shares/${id}/${ref}`);
        if (!ok) throw new Error('cleanup unavailable');
        if (this.completed.size >= 10_000) { const first = this.completed.keys().next().value; if (first !== undefined) this.completed.delete(first); }
        this.completed.set(cacheKey, Date.now() + 3_600_000);
        this.logger.log({ event: 'departure_cleanup_completed', scheme: 'ed25519' });
      }
    } catch { this.logger.warn({ event: 'departure_cleanup_unavailable', retry: 'next_bounded_batch' }); }
    finally { this.busy = false; }
  }
}
