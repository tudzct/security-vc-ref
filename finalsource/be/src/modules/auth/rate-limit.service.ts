import { HttpException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { createHmac } from 'node:crypto';
import type { Response } from 'express';

export interface RateLimitBucket {
  scope: 'registration_id' | 'client_ip' | 'normalized_email' | 'recovery_link' | 'password_change_account' | 'password_change_ip' | 'support_email' | 'support_ip';
  subject: string;
  limit: number;
  windowMs: number;
}

export interface LockedRateLimitBuckets {
  keyIds: Map<string, string>;
  retryAfterSeconds: number | null;
  now: Date;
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
    const retryAfter = await this.dataSource.transaction(async (manager) => {
      const locked = await this.lockBuckets(manager, buckets, new Date(), cooldownUntil);
      if (locked.retryAfterSeconds !== null) return locked.retryAfterSeconds;
      await this.recordEvents(manager, locked.keyIds, locked.now);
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

  getSubjectHash(scope: RateLimitBucket['scope'], subject: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw this.internalError();
    return createHmac('sha256', secret).update(`rate-limit:${scope}:${subject}`).digest('hex');
  }

  async lockBuckets(
    manager: EntityManager,
    buckets: RateLimitBucket[],
    now: Date,
    cooldownUntil?: Date | null,
  ): Promise<LockedRateLimitBuckets> {
    const distinct = new Map<string, RateLimitBucket & { subjectHash: string }>();
    for (const bucket of buckets) {
      const subjectHash = this.getSubjectHash(bucket.scope, bucket.subject);
      distinct.set(`${bucket.scope}:${subjectHash}`, { ...bucket, subjectHash });
    }
    const rows = [...distinct.values()].sort((left, right) => `${left.scope}:${left.subjectHash}`.localeCompare(`${right.scope}:${right.subjectHash}`));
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
    let longestWaitMs = cooldownUntil && cooldownUntil.getTime() > now.getTime() ? cooldownUntil.getTime() - now.getTime() : 0;

    for (const row of rows) {
      const keyId = keyIds.get(`${row.scope}:${row.subjectHash}`);
      if (!keyId) throw this.internalError();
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

    return {
      keyIds,
      now,
      retryAfterSeconds: longestWaitMs > 0 ? Math.max(1, Math.ceil(longestWaitMs / 1000)) : null,
    };
  }

  async recordEvents(manager: EntityManager, keyIds: Map<string, string>, now: Date): Promise<void> {
    for (const keyId of keyIds.values()) {
      await manager.query('INSERT INTO rate_limit_events (rate_limit_key_id, occurred_at) VALUES (?, ?)', [keyId, now]);
    }
  }

  async cleanup(): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.query(`DELETE e FROM rate_limit_events e
        INNER JOIN rate_limit_keys k ON k.id = e.rate_limit_key_id
        WHERE e.occurred_at <= CASE
          WHEN k.scope IN ('support_email', 'support_ip') THEN DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 2 HOUR)
          ELSE DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 15 MINUTE)
        END`);
      await manager.query('DELETE k FROM rate_limit_keys k LEFT JOIN rate_limit_events e ON e.rate_limit_key_id = k.id WHERE e.id IS NULL');
    });
  }

  private internalError(): HttpException {
    return new HttpException({ code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' }, 500);
  }
}
