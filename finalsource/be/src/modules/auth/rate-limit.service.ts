import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { AuthError } from './auth-error';

export interface LimitRequest {
  scopeType: 'ip' | 'email' | 'registration' | 'recovery' | 'account';
  key: string;
  endpointGroup: 'verify' | 'registration-send' | 'sign-in' | 'recovery-send' | 'recovery-reset' | 'password-change' | 'support-requests';
  limit: number;
  windowSeconds: number;
}

interface ScopeRow { id: string }
interface CountRow { count: string; oldest: Date | string | null }

@Injectable()
export class RateLimitService {
  private readonly hmacSecret: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.hmacSecret = config.getOrThrow<string>('app.rateLimitHmacSecret');
  }

  async admit(
    requests: readonly LimitRequest[],
    limitMessage = 'Too many requests. Please try again later.',
    limitCode = 'RATE_LIMIT_EXCEEDED',
  ): Promise<void> {
    try {
      await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        await this.admitWithinTransaction(manager, requests, limitMessage, limitCode);
      });
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw new AuthError(500, { code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' });
    }
  }

  async admitWithinTransaction(
    manager: EntityManager,
    requests: readonly LimitRequest[],
    limitMessage = 'Too many requests. Please try again later.',
    limitCode = 'RATE_LIMIT_EXCEEDED',
  ): Promise<void> {
    const ordered = [...requests].sort((a, b) => `${a.scopeType}:${a.endpointGroup}:${a.key}`.localeCompare(`${b.scopeType}:${b.endpointGroup}:${b.key}`));
    const now = new Date();
    const admissions: Array<{ scopeId: string; expiresAt: Date }> = [];
    let retryAfterSeconds = 0;

    for (const request of ordered) {
      const digest = this.digest(`${request.scopeType}:${request.key}`);
      await manager.query(
        'INSERT IGNORE INTO rate_limit_scopes (scope_type, scope_key_digest, endpoint_group, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))',
        [request.scopeType, digest, request.endpointGroup],
      );
      const rows = await manager.query<ScopeRow[]>(
        'SELECT id FROM rate_limit_scopes WHERE scope_type = ? AND scope_key_digest = ? AND endpoint_group = ? FOR UPDATE',
        [request.scopeType, digest, request.endpointGroup],
      );
      const scope = rows[0];
      if (!scope) throw new InternalServerErrorException();
      const cutoff = new Date(now.getTime() - request.windowSeconds * 1000);
      const counts = await manager.query<CountRow[]>(
        'SELECT COUNT(*) AS count, MIN(occurred_at) AS oldest FROM rate_limit_events WHERE rate_limit_scope_id = ? AND occurred_at > ?',
        [scope.id, cutoff],
      );
      const count = Number(counts[0]?.count ?? 0);
      if (count >= request.limit) {
        const oldest = counts[0]?.oldest ? new Date(counts[0].oldest) : now;
        retryAfterSeconds = Math.max(retryAfterSeconds, Math.max(1, Math.ceil((oldest.getTime() + request.windowSeconds * 1000 - now.getTime()) / 1000)));
      }
      admissions.push({ scopeId: scope.id, expiresAt: new Date(now.getTime() + request.windowSeconds * 1000) });
    }

    if (retryAfterSeconds > 0) {
      throw new AuthError(429, { code: limitCode, message: limitMessage, retryAfterSeconds });
    }
    for (const admission of admissions) {
      await manager.query(
        'INSERT INTO rate_limit_events (rate_limit_scope_id, occurred_at, expires_at) VALUES (?, ?, ?)',
        [admission.scopeId, now, admission.expiresAt],
      );
    }
  }

  async cleanup(manager: EntityManager): Promise<void> {
    await manager.query('DELETE FROM rate_limit_events WHERE expires_at <= CURRENT_TIMESTAMP(3) LIMIT 1000');
    await manager.query(`DELETE FROM rate_limit_scopes
      WHERE id IN (
        SELECT id FROM (
          SELECT s.id
          FROM rate_limit_scopes s
          LEFT JOIN rate_limit_events e ON e.rate_limit_scope_id = s.id
          WHERE e.id IS NULL AND s.updated_at < CURRENT_TIMESTAMP(3) - INTERVAL 15 MINUTE
          LIMIT 1000
        ) AS orphan_scopes
      )`);
  }

  private digest(value: string): Buffer {
    return createHmac('sha256', this.hmacSecret).update(value).digest();
  }
}
