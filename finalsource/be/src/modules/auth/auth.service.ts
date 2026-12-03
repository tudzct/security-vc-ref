import { HttpException, Injectable } from '@nestjs/common';
import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { VerificationEmailService } from './verification-email.service';

interface Pending {
  id: string; email: string | null; full_name: string | null; password_hash: string | null;
  terms_accepted_at: Date | null; code_digest: Buffer | null; state: string; expires_at: Date;
  verification_attempt_count: number; code_version: number; resend_available_at: Date;
  invalidation_reason: string | null;
}

const messages: Record<string, [number, string]> = {
  EMAIL_ALREADY_REGISTERED: [409, 'This email is already registered. Please sign in.'],
  INVALID_VERIFICATION_CODE: [400, 'The verification code is incorrect.'],
  VERIFICATION_EXPIRED: [410, 'Your verification code has expired. Please register again.'],
  REGISTRATION_NOT_FOUND: [404, 'Registration not found. Please register again.'],
  ALREADY_VERIFIED: [409, 'This email has already been verified. Please sign in.'],
  VERIFICATION_ATTEMPTS_EXHAUSTED: [409, 'Too many incorrect verification attempts. Please register again.'],
  VERIFICATION_NOT_READY: [409, 'Verification email is not ready. Please try again shortly.'],
  VERIFICATION_DELIVERY_FAILED: [503, 'Unable to send the verification email. Please try again.'],
};
function problem(code: string): HttpException {
  const [status, message] = messages[code]; return new HttpException({ code, message }, status);
}
function requireOne(result: { affectedRows: number }): void {
  if (result.affectedRows !== 1) throw new Error('Registration state update failed');
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DataSource, private readonly email: VerificationEmailService) {}

  private digest(prefix: string, value: string): Buffer {
    const secret = process.env.REGISTRATION_HMAC_SECRET;
    if (!secret || secret.length < 32) throw new Error('Registration secret is not configured');
    return createHmac('sha256', secret).update(prefix).update(value).digest();
  }
  private codeDigest(id: string, version: number, code: string): Buffer { return this.digest(`code:${id}:${version}:`, code); }
  private code(): string { return randomInt(0, 1_000_000).toString().padStart(6, '0'); }
  private async lockEmail(manager: EntityManager, email: string, until: Date): Promise<void> {
    const id = this.digest('email-lock:', email); const now = new Date();
    await manager.query('INSERT INTO registration_email_locks (id,expires_at,created_at,updated_at) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE expires_at=GREATEST(expires_at,VALUES(expires_at)),updated_at=VALUES(updated_at)', [id, until, now, now]);
    await manager.query('SELECT id FROM registration_email_locks WHERE id=? FOR UPDATE', [id]);
  }
  private check(row: Pending | undefined): Pending {
    if (!row) throw problem('REGISTRATION_NOT_FOUND');
    if (row.state === 'CONSUMED') throw problem('ALREADY_VERIFIED');
    if (row.state === 'INVALIDATED') throw problem(row.invalidation_reason === 'ATTEMPTS_EXHAUSTED' ? 'VERIFICATION_ATTEMPTS_EXHAUSTED' : 'REGISTRATION_NOT_FOUND');
    if (new Date(row.expires_at).getTime() <= Date.now()) throw problem('VERIFICATION_EXPIRED');
    if (row.state === 'PENDING_DELIVERY') throw problem('VERIFICATION_NOT_READY');
    return row;
  }
  private async invalidate(manager: EntityManager, id: string, reason: string): Promise<void> {
    const now = new Date(); const cleanup = new Date(now.getTime() + 86_400_000);
    requireOne(await manager.query("UPDATE pending_registrations SET state='INVALIDATED', invalidated_at=?, invalidation_reason=?, cleanup_eligible_at=?,email=NULL,full_name=NULL,password_hash=NULL,terms_accepted_at=NULL,code_digest=NULL,updated_at=? WHERE id=?", [now, reason, cleanup, now, id]));
  }
  private async deliver(id: string, email: string, version: number, code: string): Promise<void> {
    try { await this.email.send(email, code, id, version); }
    catch {
      await this.db.transaction(async (manager) => {
        const rows: Pending[] = await manager.query('SELECT * FROM pending_registrations WHERE id=? FOR UPDATE', [id]);
        if (rows[0]?.state === 'PENDING_DELIVERY' && rows[0].code_version === version) await this.invalidate(manager, id, 'DELIVERY_FAILED');
      });
      throw problem('VERIFICATION_DELIVERY_FAILED');
    }
    await this.db.transaction(async (manager) => {
      const rows: Pending[] = await manager.query('SELECT * FROM pending_registrations WHERE id=? FOR UPDATE', [id]);
      const row = rows[0];
      if (!row || row.state !== 'PENDING_DELIVERY' || row.code_version !== version) throw problem('VERIFICATION_DELIVERY_FAILED');
      if (new Date(row.expires_at).getTime() <= Date.now()) throw problem('VERIFICATION_EXPIRED');
      const result: { affectedRows: number } = await manager.query("UPDATE pending_registrations SET state='PENDING',updated_at=? WHERE id=? AND state='PENDING_DELIVERY' AND code_version=?", [new Date(), id, version]);
      if (result.affectedRows !== 1) throw problem('VERIFICATION_DELIVERY_FAILED');
    });
  }
  async register(dto: RegisterDto, _ip: string): Promise<{ message: string; data: object }> {
    const email = dto.email.trim().toLowerCase();
    const id = randomUUID(); const code = this.code(); const now = new Date();
    const expires = new Date(now.getTime() + 600_000); const resend = new Date(now.getTime() + 60_000);
    const hash = await bcrypt.hash(dto.password, 12);
    await this.db.transaction(async (manager) => {
      await this.lockEmail(manager, email, expires);
      const users: Array<{ id: string }> = await manager.query('SELECT id FROM users WHERE email=?', [email]);
      if (users.length) throw problem('EMAIL_ALREADY_REGISTERED');
      const old: Pending[] = await manager.query("SELECT * FROM pending_registrations WHERE email=? AND state IN ('PENDING','PENDING_DELIVERY') FOR UPDATE", [email]);
      for (const row of old) await this.invalidate(manager, row.id, 'SUPERSEDED');
      await manager.query("INSERT INTO pending_registrations (id,email,full_name,password_hash,terms_accepted_at,code_digest,state,issued_at,expires_at,verification_attempt_count,code_version,last_send_attempt_at,resend_available_at,cleanup_eligible_at,created_at,updated_at) VALUES (?,?,?,?,?,?,'PENDING_DELIVERY',?,?,0,1,?,?,?,?,?)", [id, email, dto.fullName.trim(), hash, now, this.codeDigest(id, 1, code), now, expires, now, resend, new Date(expires.getTime()+86_400_000), now, now]);
    });
    await this.deliver(id, email, 1, code);
    return { message: 'Verification email sent. Please check your inbox.', data: { registrationId: id, email, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: expires.toISOString(), resendAvailableAt: resend.toISOString() } };
  }
  async verify(id: string, code: string, _ip: string): Promise<{ message: string; data: object }> {
    const result = await this.db.transaction(async (manager) => {
      const rows: Pending[] = await manager.query('SELECT * FROM pending_registrations WHERE id=? FOR UPDATE', [id]);
      const row = this.check(rows[0]);
      if (!row.code_digest || !timingSafeEqual(row.code_digest, this.codeDigest(id, row.code_version, code))) {
        const attempts = row.verification_attempt_count + 1;
        requireOne(await manager.query('UPDATE pending_registrations SET verification_attempt_count=?,updated_at=? WHERE id=?', [attempts, new Date(), id]));
        if (attempts >= 5) { await this.invalidate(manager, id, 'ATTEMPTS_EXHAUSTED'); return { error: 'VERIFICATION_ATTEMPTS_EXHAUSTED' }; }
        return { error: 'INVALID_VERIFICATION_CODE' };
      }
      if (!row.email || !row.full_name || !row.password_hash || !row.terms_accepted_at) throw new Error('Pending registration incomplete');
      const userId = randomUUID(); const now = new Date();
      const existing: Array<{ id: string }> = await manager.query('SELECT id FROM users WHERE email=?', [row.email]);
      if (existing.length) return { error: 'EMAIL_ALREADY_REGISTERED' };
      await manager.query("INSERT INTO users (id,full_name,email,password_hash,status,email_verified_at,terms_accepted_at,created_at,updated_at) VALUES (?,?,?,?,'ACTIVE',?,?,?,?)", [userId,row.full_name,row.email,row.password_hash,now,row.terms_accepted_at,now,now]);
      requireOne(await manager.query("UPDATE pending_registrations SET state='CONSUMED',consumed_at=?,cleanup_eligible_at=?,email=NULL,full_name=NULL,password_hash=NULL,terms_accepted_at=NULL,code_digest=NULL,updated_at=? WHERE id=?", [now,new Date(now.getTime()+86_400_000),now,id]));
      return { user: { id: userId, fullName: row.full_name, email: row.email, status: 'ACTIVE', emailVerified: true } };
    });
    if (result.error) throw problem(result.error);
    return { message: 'Email verified successfully. Please sign in.', data: { user: result.user } };
  }
  async resend(id: string, _ip: string): Promise<{ message: string; data: object }> {
    const issued = await this.db.transaction(async (manager) => {
      const rows: Pending[] = await manager.query('SELECT * FROM pending_registrations WHERE id=? FOR UPDATE', [id]);
      const row = this.check(rows[0]); const now = new Date();
      const seconds = Math.ceil((new Date(row.resend_available_at).getTime() - now.getTime()) / 1000);
      if (seconds > 0) throw new HttpException({ code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Please try again later.', retryAfterSeconds: seconds }, 429);
      if (!row.email || !row.code_digest) throw problem('REGISTRATION_NOT_FOUND');
      let code = this.code(); while (timingSafeEqual(row.code_digest, this.codeDigest(id, row.code_version, code))) code = this.code();
      const version = row.code_version + 1; const available = new Date(now.getTime()+60_000);
      requireOne(await manager.query("UPDATE pending_registrations SET state='PENDING_DELIVERY',code_digest=?,code_version=?,last_send_attempt_at=?,resend_available_at=?,updated_at=? WHERE id=?", [this.codeDigest(id,version,code),version,now,available,now,id]));
      return { email: row.email, code, version, available, expires: new Date(row.expires_at) };
    });
    await this.deliver(id, issued.email, issued.version, issued.code);
    return { message: 'Verification code resent. Please check your inbox.', data: { registrationId:id,status:'PENDING_EMAIL_VERIFICATION',expiresAt:issued.expires.toISOString(),resendAvailableAt:issued.available.toISOString() } };
  }
}
