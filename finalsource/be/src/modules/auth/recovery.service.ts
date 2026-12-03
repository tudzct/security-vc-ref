import { HttpException, Injectable, Logger, OnModuleDestroy, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { DataSource, type EntityManager } from 'typeorm';
import { RecoveryEmailService } from './recovery-email.service';

const invalid = (): HttpException => new HttpException({ code: 'INVALID_RECOVERY_LINK', message: 'This recovery link is invalid or no longer available. Please request a new link.' }, 400);
const expired = (): HttpException => new HttpException({ code: 'RECOVERY_LINK_EXPIRED', message: 'This recovery link has expired. Please request a new link.' }, 410);
@Injectable()
export class RecoveryService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RecoveryService.name);
  private timer?: ReturnType<typeof setInterval>;
  constructor(private readonly db: DataSource, private readonly email: RecoveryEmailService) {}
  onModuleInit(): void { this.timer = setInterval(() => { void this.cleanup().catch(() => this.logger.error('auth.recovery.cleanup.failed')); }, 3_600_000); this.timer.unref(); }
  onModuleDestroy(): void { if (this.timer) clearInterval(this.timer); }
  private digest(key: string, domain: string, value: string): Buffer { const secret = process.env[key]; if (!secret || secret.length < 32) throw new Error('Recovery configuration unavailable'); return createHmac('sha256', secret).update(domain).update(value).digest(); }
  private code(value: string): Buffer { return this.digest('RECOVERY_CODE_HMAC_SECRET', 'recovery-code:', value); }
  private async transaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    const runner = this.db.createQueryRunner();
    try {
      try {
        await runner.connect();
      } catch {
        throw new ServiceUnavailableException({
          code: 'RECOVERY_SERVICE_UNAVAILABLE',
          message: 'Password recovery is temporarily unavailable. Please try again later.',
        });
      }
      return await runner.manager.transaction(work);
    } finally {
      await runner.release();
    }
  }
  private async cleanup(): Promise<void> { await this.db.query('DELETE FROM password_recoveries WHERE expires_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 7 DAY) LIMIT 500'); await this.db.query('DELETE FROM recovery_limit_events WHERE expires_at <= UTC_TIMESTAMP(3) LIMIT 500'); await this.db.query('DELETE FROM recovery_limit_buckets WHERE expires_at <= UTC_TIMESTAMP(3) LIMIT 500'); }
  async limit(keys: Array<{ scope: string; value: string }>): Promise<void> {
    const entries = keys.map(k => ({ scope: k.scope, id: this.digest('RECOVERY_LIMIT_HMAC_SECRET', `${k.scope}:`, k.value) })).sort((a,b) => Buffer.compare(a.id,b.id));
    const wait = await this.transaction(async manager => {
      const now = new Date(); const expiry = new Date(now.getTime()+900_000); let delay = 0;
      for (const e of entries) { await manager.query('INSERT INTO recovery_limit_buckets(id,scope,expires_at,created_at,updated_at) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id',[e.id,e.scope,expiry,now,now]); await manager.query('SELECT id FROM recovery_limit_buckets WHERE id=? FOR UPDATE',[e.id]); const events: Array<{occurred_at: Date}> = await manager.query('SELECT occurred_at FROM recovery_limit_events WHERE bucket_id=? AND expires_at>? ORDER BY occurred_at',[e.id,now]); if (events.length>=5) delay=Math.max(delay,Math.ceil((new Date(events[events.length-5].occurred_at).getTime()+900_000-now.getTime())/1000)); }
      if (delay>0) return delay;
      for (const e of entries) { await manager.query('INSERT INTO recovery_limit_events(id,bucket_id,occurred_at,expires_at) VALUES(?,?,?,?)',[randomUUID(),e.id,now,expiry]); await manager.query('UPDATE recovery_limit_buckets SET expires_at=GREATEST(expires_at,?),updated_at=? WHERE id=?',[expiry,now,e.id]); }
      return 0;
    });
    if (wait>0) throw new HttpException({ code:'RATE_LIMIT_EXCEEDED', message:'Too many recovery attempts. Please try again later.', retryAfterSeconds:wait },429);
  }
  async forgot(address: string): Promise<void> {
    const origin=process.env.RECOVERY_FRONTEND_ORIGIN; if (!origin) throw new Error('Recovery frontend unavailable');
    const url=new URL('/reset-password',origin); const code=randomBytes(32).toString('base64url'); const now=new Date(); const expiry=new Date(now.getTime()+900_000);
    const found=await this.transaction(async manager => { const rows:Array<{id:string}> = await manager.query("SELECT id FROM users WHERE email=? AND status='ACTIVE' AND email_verified_at IS NOT NULL FOR UPDATE",[address]); if (!rows[0]) return false; await manager.query('INSERT INTO password_recoveries(id,user_id,code_digest,issued_at,expires_at,consumed_at,created_at,updated_at) VALUES(?,?,?,?,?,NULL,?,?) ON DUPLICATE KEY UPDATE id=VALUES(id),code_digest=VALUES(code_digest),issued_at=VALUES(issued_at),expires_at=VALUES(expires_at),consumed_at=NULL,created_at=VALUES(created_at),updated_at=VALUES(updated_at)',[randomUUID(),rows[0].id,this.code(code),now,expiry,now,now]); return true; });
    if (found) { url.searchParams.set('code',code); void this.email.send(address,url.toString()).catch(() => this.logger.warn('auth.recovery.delivery.failed')); }
  }
  async reset(code: string, password: string): Promise<void> {
    if (code.length > 256) throw invalid();
    const digest=this.code(code); const hash=await bcrypt.hash(password,12);
    const outcome=await this.transaction(async manager => {
      const candidates:Array<{user_id:string}> = await manager.query('SELECT user_id FROM password_recoveries WHERE code_digest=?',[digest]); if (!candidates[0]) return 'invalid';
      const users:Array<{id:string}> = await manager.query("SELECT id FROM users WHERE id=? AND status='ACTIVE' AND email_verified_at IS NOT NULL FOR UPDATE",[candidates[0].user_id]); if (!users[0]) return 'invalid';
      const rows:Array<{id:string;expires_at:Date;consumed_at:Date|null}> = await manager.query('SELECT id,expires_at,consumed_at FROM password_recoveries WHERE user_id=? AND code_digest=? FOR UPDATE',[users[0].id,digest]); const row=rows[0]; if (!row || row.consumed_at) return 'invalid'; if (new Date(row.expires_at).getTime()<=Date.now()) return 'expired';
      await manager.query('UPDATE users SET password_hash=?,updated_at=? WHERE id=?',[hash,new Date(),users[0].id]); await manager.query('UPDATE password_recoveries SET consumed_at=?,updated_at=? WHERE id=?',[new Date(),new Date(),row.id]); await manager.query('DELETE FROM auth_sessions WHERE user_id=?',[users[0].id]); return 'ok';
    }); if(outcome==='invalid') throw invalid(); if(outcome==='expired') throw expired();
  }
}
