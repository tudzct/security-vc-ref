import { BadRequestException, ForbiddenException, Injectable, Logger, OnModuleDestroy, ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { DataSource, EntityManager } from 'typeorm';
import { ContentShares, Participants, Sessions } from '../sessions/session.entities';
import { internalQuery, safeMessage, str, uuidPattern } from '../sessions/session-data';
import type { SessionIdentity } from '../sessions/session-auth.guard';

const root = '/content-data';
const sourcePattern = /^[0-9a-f]{64}$/;
interface Source { sourceReference: string; sessionId: string; principalId: string; kind: 'SCREEN' | 'PDF'; created: number; bytes: number; digest: string }
@Injectable()
export class ContentSources implements OnModuleDestroy {
  private readonly logger = new Logger('ContentSecurity');
  private readonly budgets = new Map<string, { at: number; count: number }>();
  private busy = false;
  private readonly timer = setInterval(() => { void this.cleanup().catch(() => this.logger.warn({ event: 'content_cleanup_failed' })); }, 60_000);
  constructor(private readonly db: DataSource) { this.timer.unref(); }
  onModuleDestroy(): void { clearInterval(this.timer); }
  identity(id: string, identity: SessionIdentity | undefined): SessionIdentity {
    if (!uuidPattern.test(id)) throw new BadRequestException(safeMessage);
    if (!identity || identity.sessionId !== id) { this.logger.warn({ event: 'content_scope_rejected' }); throw new ForbiddenException(safeMessage); }
    const now = Date.now();
    for (const [key, b] of this.budgets) if (b.at + 60_000 <= now) this.budgets.delete(key);
    for (const [key, max] of [['global', 600], [createHash('sha256').update(id + identity.principalId).digest('hex'), 60]] as const) {
      const b = this.budgets.get(key) ?? { at: now, count: 0 };
      if ((!this.budgets.has(key) && this.budgets.size >= 10_000) || ++b.count > max) { this.logger.warn({ event: 'content_budget_rejected' }); throw new ServiceUnavailableException(safeMessage); }
      this.budgets.set(key, b);
    }
    return identity;
  }
  async member(manager: EntityManager, identity: SessionIdentity) {
    const member = await internalQuery(manager, Participants).where('r.sessionId = :sessionId AND r.principalId = :principalId AND r.status = :status', { ...identity, status: 'JOINED' }).getOne();
    if (!member) throw new ForbiddenException(safeMessage);
    return member;
  }
  private async metadata(ref: string): Promise<Source> {
    if (!sourcePattern.test(ref)) throw new BadRequestException(safeMessage);
    try {
      const p = root + '/' + ref + '.json';
      if ((await stat(p)).size > 2048) throw new Error('size');
      const s: unknown = JSON.parse(await readFile(p, 'utf8'));
      if (!s || typeof s !== 'object' || !('sourceReference' in s) || s.sourceReference !== ref || !('sessionId' in s) || typeof s.sessionId !== 'string' || !uuidPattern.test(s.sessionId)
        || !('principalId' in s) || typeof s.principalId !== 'string' || !uuidPattern.test(s.principalId) || !('kind' in s) || (s.kind !== 'PDF' && s.kind !== 'SCREEN')
        || !('created' in s) || typeof s.created !== 'number' || !Number.isSafeInteger(s.created) || !('bytes' in s) || typeof s.bytes !== 'number' || !Number.isSafeInteger(s.bytes) || s.bytes < 0 || s.bytes > 10 * 1024 * 1024
        || !('digest' in s) || typeof s.digest !== 'string' || !/^[0-9a-f]{64}$/.test(s.digest)) throw new Error('schema');
      return { sourceReference: ref, sessionId: s.sessionId, principalId: s.principalId, kind: s.kind, created: s.created, bytes: s.bytes, digest: s.digest };
    } catch { throw new UnprocessableEntityException(safeMessage); }
  }
  async selected(ref: string, kind: string, identity: SessionIdentity, manager: EntityManager): Promise<void> {
    const source = await this.metadata(ref);
    if (source.sessionId !== identity.sessionId || source.principalId !== identity.principalId || source.kind !== kind) throw new ForbiddenException(safeMessage);
    if (Date.now() - source.created > 900_000 || await manager.getRepository(ContentShares).countBy({ sourceReference: ref }) !== 0) throw new UnprocessableEntityException(safeMessage);
    if (kind === 'PDF') await this.bytes(source);
  }
  private async bytes(source: Source): Promise<Buffer> {
    const path = root + '/' + source.sourceReference + '.pdf';
    if ((await stat(path)).size !== source.bytes) throw new ServiceUnavailableException(safeMessage);
    const bytes = await readFile(path);
    if (createHash('sha256').update(bytes).digest('hex') !== source.digest) throw new ServiceUnavailableException(safeMessage);
    return bytes;
  }
  async register(id: string, access: SessionIdentity | undefined, pdf?: Buffer) {
    const identity = this.identity(id, access);
    if (this.busy) throw new ServiceUnavailableException(safeMessage);
    this.busy = true;
    try {
      const session = await internalQuery(this.db.manager, Sessions).where('r.id = :id', { id }).getOne();
      const member = await this.member(this.db.manager, identity);
      if (!session || str(session, 'status') !== 'LIVE' || (str(session, 'kind') === 'LIVE_STREAM' && str(member, 'role') === 'VIEWER')) throw new UnprocessableEntityException(safeMessage);
      if (pdf && (pdf.length > 10 * 1024 * 1024 || !/^%PDF-(1\.[0-7]|2\.0)/.test(pdf.subarray(0, 16).toString('ascii')) || !pdf.subarray(-1024).includes(Buffer.from('%%EOF')))) throw new BadRequestException(safeMessage);
      await mkdir(root, { recursive: true, mode: 0o700 });
      const files = await readdir(root);
      if (files.length >= 2048) throw new ServiceUnavailableException(safeMessage);
      let size = pdf?.length ?? 0, owned = 0;
      for (const file of files) {
        size += (await stat(root + '/' + file)).size;
        if (/^[0-9a-f]{64}\.json$/.test(file)) { const s = await this.metadata(file.slice(0, -5)); if (s.sessionId === id && s.principalId === identity.principalId && Date.now() - s.created < 900_000) owned++; }
      }
      if (size > 256 * 1024 * 1024 || owned >= 5) throw new ServiceUnavailableException(safeMessage);
      const ref = randomBytes(32).toString('hex');
      const source: Source = { sourceReference: ref, sessionId: id, principalId: identity.principalId, kind: pdf ? 'PDF' : 'SCREEN', created: Date.now(), bytes: pdf?.length ?? 0, digest: createHash('sha256').update(pdf ?? Buffer.alloc(0)).digest('hex') };
      if (pdf) await writeFile(root + '/' + ref + '.pdf', pdf, { mode: 0o600, flag: 'wx' });
      await writeFile(root + '/' + ref + '.tmp', JSON.stringify(source), { mode: 0o600, flag: 'wx' });
      await rename(root + '/' + ref + '.tmp', root + '/' + ref + '.json');
      this.logger.log({ event: 'content_source_registered', kind: source.kind });
      return { sourceReference: ref, kind: source.kind };
    } finally { this.busy = false; }
  }
  async pdf(id: string, ref: string, access: SessionIdentity | undefined): Promise<Buffer> {
    const identity = this.identity(id, access);
    return this.db.transaction('READ COMMITTED', async manager => {
      const session = await internalQuery(manager, Sessions).where('r.id = :id', { id }).setLock('pessimistic_read').getOne();
      await this.member(manager, identity);
      if (!session || str(session, 'status') !== 'LIVE') throw new ForbiddenException(safeMessage);
      const share = await internalQuery(manager, ContentShares).where('r.sessionId = :id AND r.sourceReference = :ref AND r.status = :status AND r.kind = :kind', { id, ref, status: 'ACTIVE', kind: 'PDF' }).getOne();
      if (!share) throw new ForbiddenException(safeMessage);
      const source = await this.metadata(ref);
      if (source.sessionId !== id || source.kind !== 'PDF') throw new ForbiddenException(safeMessage);
      return this.bytes(source);
    });
  }
  async cleanup(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      await mkdir(root, { recursive: true, mode: 0o700 });
      const files = await readdir(root);
      for (const file of files.slice(0, 2048)) {
        if (/^[0-9a-f]{64}\.(tmp|pdf)$/.test(file)) {
          const path = root + '/' + file;
          if (Date.now() - (await stat(path)).mtimeMs > 900_000 && !files.includes(file.slice(0, 64) + '.json')) await unlink(path);
          continue;
        }
        if (!/^[0-9a-f]{64}\.json$/.test(file)) continue;
        const ref = file.slice(0, -5), source = await this.metadata(ref);
        const share = await internalQuery(this.db.manager, ContentShares).where('r.sourceReference = :ref', { ref }).getOne();
        if (share && str(share, 'status') === 'ACTIVE') continue;
        const until = share?.stoppedAt instanceof Date ? share.stoppedAt.getTime() + 86_400_000 : source.created + 900_000;
        if (until > Date.now()) continue;
        // Serialize cleanup with START; recheck after acquiring the same session lock.
        await this.db.transaction('SERIALIZABLE', async manager => {
          await internalQuery(manager, Sessions).where('r.id = :id', { id: source.sessionId }).setLock('pessimistic_write').getOne();
          if (await manager.getRepository(ContentShares).countBy({ sourceReference: ref, status: 'ACTIVE' })) return;
          await unlink(root + '/' + ref + '.pdf').catch(() => undefined);
          await unlink(root + '/' + ref + '.json');
        });
      }
    } finally { this.busy = false; }
  }
}
