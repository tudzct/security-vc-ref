import { HttpException, Injectable } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { DataSource } from 'typeorm';

type Scope = 'REGISTER_EMAIL' | 'REGISTER_IP' | 'VERIFY_ID' | 'VERIFY_IP';
export interface LimitKey { scope: Scope; value: string }
const policy: Record<Scope, { max: number; window: number }> = {
  REGISTER_EMAIL: { max: 3, window: 900 }, REGISTER_IP: { max: 10, window: 900 },
  VERIFY_ID: { max: 5, window: 60 }, VERIFY_IP: { max: 30, window: 60 },
};

@Injectable()
export class RateLimitService {
  constructor(private readonly dataSource: DataSource) {}

  private key(scope: Scope, value: string): Buffer {
    const secret = process.env.REGISTRATION_HMAC_SECRET;
    if (!secret || secret.length < 32) throw new Error('Registration secret is not configured');
    return createHmac('sha256', secret).update(`rate:${scope}:`).update(value).digest();
  }

  async admit(keys: LimitKey[]): Promise<void> {
    const sorted = keys.map(({ scope, value }) => ({ scope, id: this.key(scope, value) }))
      .sort((left, right) => Buffer.compare(left.id, right.id));
    const wait = await this.dataSource.transaction(async (manager) => {
      const now = new Date();
      let maximumWait = 0;
      for (const key of sorted) {
        const expiry = new Date(now.getTime() + policy[key.scope].window * 1000);
        await manager.query('INSERT INTO rate_limit_buckets (id,scope,expires_at,created_at,updated_at) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id', [key.id, key.scope, expiry, now, now]);
        const locked: Array<{ id: Buffer }> = await manager.query('SELECT id FROM rate_limit_buckets WHERE id=? FOR UPDATE', [key.id]);
        if (locked.length !== 1) throw new Error('Rate-limit bucket lock failed');
        const rows: Array<{ admitted_at: Date }> = await manager.query('SELECT admitted_at FROM rate_limit_events WHERE bucket_id=? AND expires_at>? ORDER BY admitted_at ASC', [key.id, now]);
        if (rows.length >= policy[key.scope].max) {
          const remaining = Math.ceil((new Date(rows[0].admitted_at).getTime() + policy[key.scope].window * 1000 - now.getTime()) / 1000);
          maximumWait = Math.max(maximumWait, remaining);
        }
      }
      if (maximumWait > 0) return maximumWait;
      for (const key of sorted) {
        const expiry = new Date(now.getTime() + policy[key.scope].window * 1000);
        const inserted: { affectedRows: number } = await manager.query('INSERT INTO rate_limit_events (id,bucket_id,admitted_at,expires_at) VALUES (UUID(),?,?,?)', [key.id, now, expiry]);
        if (inserted.affectedRows !== 1) throw new Error('Rate-limit event insertion failed');
        const updated: { affectedRows: number } = await manager.query('UPDATE rate_limit_buckets SET expires_at=?, updated_at=? WHERE id=?', [expiry, now, key.id]);
        if (updated.affectedRows !== 1) throw new Error('Rate-limit bucket update failed');
      }
      return 0;
    });
    if (wait > 0) throw new HttpException({ code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Please try again later.', retryAfterSeconds: wait }, 429);
  }
}
