import { HttpException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createHmac } from 'node:crypto';
import type { Response } from 'express';

export interface RateLimitBucket {
  scope: 'registration_id' | 'client_ip' | 'normalized_email' | 'recovery_link' | 'password_change_account' | 'password_change_ip';
  subject: string;
  limit: number;
  windowMs: number;
}

@Injectable()
export class RateLimitService {
  constructor(private readonly dataSource: DataSource) {}

  async admit(
    buckets: RateLimitBucket[],
    cooldownUntil?: Date | null,
    throttledMessage = 'Too many requests. Please try again later.',
    dependencyFailure?: HttpException,
    response?: Response,
    throttledCode = 'RATE_LIMIT_EXCEEDED',
  ): Promise<void> {
    const failure = () => dependencyFailure ?? this.internalError();
    const secret = process.env.JWT_SECRET;
    if (!secret) throw failure();
    const distinct = new Map<string, RateLimitBucket & { subjectHash: string }>();
    for (const bucket of buckets) {
      const subjectHash = createHmac('sha256', secret).update(`rate-limit:${bucket.scope}:${bucket.subject}`).digest('hex');
      distinct.set(`${bucket.scope}:${subjectHash}`, { ...bucket, subjectHash });
    }
    const rows = [...distinct.values()].sort((left, right) => `${left.scope}:${left.subjectHash}`.localeCompare(`${right.scope}:${right.subjectHash}`));
    const retryAfter = await this.dataSource.transaction(async (manager) => {
      for (const row of rows) {
        await manager.query(
          'INSERT IGNORE INTO rate_limit_keys (scope, subject_hash, created_at, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))',
          [row.scope, row.subjectHash],
        );
      }
      const keys = await manager.query<Array<{ id: string; scope: string; subjectHash: string }>>(
        `SELECT id, scope, subject_hash AS subjectHash FROM rate_limit_keys WHERE ${rows.map(() => '(scope = ? AND subject_hash = ?)').join(' OR ')} ORDER BY scope, subject_hash FOR UPDATE`,
        rows.flatMap((row) => [row.scope, row.subjectHash]),
      );
      const keyIds = new Map(keys.map((key) => [`${key.scope}:${key.subjectHash}`, key.id]));
      const now = new Date();
      let longestWaitMs = cooldownUntil && cooldownUntil.getTime() > now.getTime() ? cooldownUntil.getTime() - now.getTime() : 0;

      for (const row of rows) {
        const keyId = keyIds.get(`${row.scope}:${row.subjectHash}`);
        if (!keyId) throw failure();
        const windowStart = new Date(now.getTime() - row.windowMs);
        const result = await manager.query<Array<{ eventCount: string | number; oldest: Date | string | null }>>(
          'SELECT COUNT(*) AS eventCount, MIN(occurred_at) AS oldest FROM rate_limit_events WHERE rate_limit_key_id = ? AND occurred_at > ?',
          [keyId, windowStart],
        );
        const count = Number(result[0]?.eventCount ?? 0);
        if (count >= row.limit) {
          const oldestValue = result[0]?.oldest;
          const oldest = oldestValue ? (oldestValue instanceof Date ? oldestValue : new Date(oldestValue)) : now;
          longestWaitMs = Math.max(longestWaitMs, oldest.getTime() + row.windowMs - now.getTime());
        }
      }

      if (longestWaitMs > 0) return Math.ceil(longestWaitMs / 1000);
      for (const row of rows) {
        const keyId = keyIds.get(`${row.scope}:${row.subjectHash}`);
        if (!keyId) throw failure();
        await manager.query('INSERT INTO rate_limit_events (rate_limit_key_id, occurred_at) VALUES (?, ?)', [keyId, now]);
      }
      return null;
    }).catch(() => {
      throw failure();
    });

    if (retryAfter !== null) {
      response?.setHeader('Retry-After', String(retryAfter));
      throw new HttpException({
        code: throttledCode,
        message: throttledMessage,
        retryAfterSeconds: retryAfter,
      }, 429);
    }
  }

  async cleanup(): Promise<void> {
    const cutoff = new Date(Date.now() - 15 * 60 * 1000);
    await this.dataSource.transaction(async (manager) => {
      await manager.query('DELETE FROM rate_limit_events WHERE occurred_at <= ?', [cutoff]);
      await manager.query('DELETE k FROM rate_limit_keys k LEFT JOIN rate_limit_events e ON e.rate_limit_key_id = k.id WHERE e.id IS NULL');
    });
  }

  private internalError(): HttpException {
    return new HttpException({ code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' }, 500);
  }
}
