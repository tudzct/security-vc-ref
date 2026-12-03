import { HttpException, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';

type User = { id: string; full_name: string; email: string; password_hash: string; status: string; email_verified_at: Date | null };
type Session = { user: { id: string; fullName: string; email: string; status: string; emailVerified: boolean }; session: { expiresAt: string } };
const messages = { INVALID_CREDENTIALS: [401, 'Email or password is incorrect.'], UNAUTHENTICATED: [401, 'Please sign in to continue.'], RATE_LIMIT_EXCEEDED: [429, 'Too many sign-in attempts. Please try again later.'], AUTH_SERVICE_UNAVAILABLE: [503, 'Sign-in is temporarily unavailable. Please try again later.'] } as const;
function problem(code: keyof typeof messages, extra: Record<string, unknown> = {}): HttpException { return new HttpException({ code, message: messages[code][1], ...extra }, messages[code][0]); }

@Injectable()
export class LoginService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly database: DataSource) {}
  private cleanupTimer?: ReturnType<typeof setInterval>;
  onModuleInit(): void { this.cleanupTimer = setInterval(() => { void this.cleanup().catch(() => undefined); }, 3_600_000); this.cleanupTimer.unref(); void this.cleanup().catch(() => undefined); }
  onModuleDestroy(): void { if (this.cleanupTimer) clearInterval(this.cleanupTimer); }
  private secret(name: string): string { const value = process.env[name]; if (!value || value.length < 32) throw problem('AUTH_SERVICE_UNAVAILABLE'); return value; }
  private digest(secret: string, domain: string, value: string): Buffer { return createHmac('sha256', this.secret(secret)).update(domain).update(value).digest(); }
  private sessionId(token: string): Buffer { return this.digest('LOGIN_SESSION_HMAC_SECRET', 'session:', token); }
  private bucket(scope: string, value: string): Buffer { return this.digest('LOGIN_LIMIT_HMAC_SECRET', `login:${scope}:`, value); }
  private async cleanup(): Promise<void> {
    await this.database.query('DELETE FROM auth_sessions WHERE expires_at <= UTC_TIMESTAMP(3) LIMIT 500');
    await this.database.transaction(async (manager) => {
      const expired: Array<{ id: Buffer }> = await manager.query('SELECT id FROM login_limit_buckets WHERE expires_at <= UTC_TIMESTAMP(3) ORDER BY expires_at LIMIT 500 FOR UPDATE');
      for (const bucket of expired) await manager.query('DELETE FROM login_limit_buckets WHERE id=? AND expires_at <= UTC_TIMESTAMP(3)', [bucket.id]);
    });
  }
  private async event(manager: EntityManager, bucket: Buffer, now: Date): Promise<void> {
    const expiry = new Date(now.getTime() + 900_000);
    await manager.query('INSERT INTO login_limit_events(id,bucket_id,occurred_at,expires_at) VALUES (?,?,?,?)', [randomUUID(), bucket, now, expiry]);
    await manager.query('UPDATE login_limit_buckets SET expires_at=GREATEST(expires_at,?),updated_at=? WHERE id=?', [expiry, now, bucket]);
  }
  private payload(user: User, expires: Date): Session { return { user: { id: user.id, fullName: user.full_name, email: user.email, status: user.status, emailVerified: true }, session: { expiresAt: expires.toISOString() } }; }
  async countInvalid(ip: string): Promise<void> {
    const id=this.bucket('IP_REQUEST',ip);
    const wait=await this.database.transaction(async (manager) => {
      const now=new Date(); const expires=new Date(now.getTime()+900_000);
      await manager.query('INSERT INTO login_limit_buckets(id,scope,expires_at,created_at,updated_at) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id',[id,'IP_REQUEST',expires,now,now]);
      await manager.query('SELECT id FROM login_limit_buckets WHERE id=? FOR UPDATE',[id]);
      const events:Array<{occurred_at:Date}>=await manager.query('SELECT occurred_at FROM login_limit_events WHERE bucket_id=? AND expires_at>? ORDER BY occurred_at',[id,now]);
      if (events.length>=30) return Math.max(1,Math.ceil((new Date(events[events.length-30].occurred_at).getTime()+900_000-now.getTime())/1000));
      await this.event(manager,id,now); return 0;
    });
    if (wait>0) throw problem('RATE_LIMIT_EXCEEDED',{retryAfterSeconds:wait});
  }
  async login(email: string, password: string, ip: string): Promise<{ token: string; data: Session }> {
    const normalized = email.trim().toLowerCase();
    const emailKey = this.bucket('EMAIL_FAILURE', normalized); const ipKey = this.bucket('IP_REQUEST', ip);
    const outcome = await this.database.transaction(async (manager) => {
      const now = new Date(); const initialExpiry = new Date(now.getTime() + 900_000);
      const keys = [{ id: emailKey, scope: 'EMAIL_FAILURE', max: 5 }, { id: ipKey, scope: 'IP_REQUEST', max: 30 }].sort((a, b) => Buffer.compare(a.id, b.id));
      let wait = 0;
      for (const key of keys) {
        await manager.query('INSERT INTO login_limit_buckets(id,scope,expires_at,created_at,updated_at) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id', [key.id,key.scope,initialExpiry,now,now]);
        await manager.query('SELECT id FROM login_limit_buckets WHERE id=? FOR UPDATE', [key.id]);
        const events: Array<{ occurred_at: Date }> = await manager.query('SELECT occurred_at FROM login_limit_events WHERE bucket_id=? AND expires_at>? ORDER BY occurred_at', [key.id,now]);
        if (events.length >= key.max) wait = Math.max(wait, Math.ceil((new Date(events[events.length-key.max].occurred_at).getTime()+900_000-now.getTime())/1000));
      }
      if (wait > 0) return { wait };
      await this.event(manager, ipKey, now);
      const users: User[] = await manager.query('SELECT id,full_name,email,password_hash,status,email_verified_at FROM users WHERE email=? LIMIT 1', [normalized]);
      const user = users[0];
      const valid = user ? await bcrypt.compare(password, user.password_hash) : await bcrypt.compare(password, '$2b$12$C6UzMDM.H6dfI/f/IKcEe.ouB6hZg8JVqE1mE.1z8R2MzdMl8uO6a');
      if (!user || !valid || user.status !== 'ACTIVE' || !user.email_verified_at) { await this.event(manager,emailKey,now); return { invalid: true }; }
      await manager.query('DELETE FROM login_limit_events WHERE bucket_id=?', [emailKey]);
      const token = randomBytes(32).toString('base64url'); const expires = new Date(now.getTime()+28_800_000);
      await manager.query('INSERT INTO auth_sessions(id,user_id,created_at,updated_at,expires_at) VALUES (?,?,?,?,?)', [this.sessionId(token),user.id,now,now,expires]);
      return { token, data: this.payload(user, expires) };
    });
    if ('wait' in outcome && outcome.wait !== undefined) throw problem('RATE_LIMIT_EXCEEDED', { retryAfterSeconds: Math.max(1,outcome.wait) });
    if ('invalid' in outcome) throw problem('INVALID_CREDENTIALS');
    if (!('token' in outcome) || !outcome.token || !outcome.data) throw problem('AUTH_SERVICE_UNAVAILABLE');
    return { token: outcome.token, data: outcome.data };
  }
  async session(token: string | undefined): Promise<Session> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw problem('UNAUTHENTICATED');
    const rows: Array<User & { expires_at: Date }> = await this.database.query('SELECT u.id,u.full_name,u.email,u.status,u.email_verified_at,s.expires_at FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>UTC_TIMESTAMP(3) AND u.status=? AND u.email_verified_at IS NOT NULL LIMIT 1', [this.sessionId(token),'ACTIVE']);
    if (!rows[0]) throw problem('UNAUTHENTICATED');
    return this.payload(rows[0],new Date(rows[0].expires_at));
  }
}
