import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import { DataSource, EntityManager } from 'typeorm';
import type { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { SupportApiError } from './support-api.error';

interface SupportRequestRow {
  submission_id: string;
  email: string;
  subject: string;
  message: string | null;
  reference: string;
  status: string;
  created_at: Date | string;
}

interface RateLimitScopeRow {
  id: string | number;
  scope_type: string;
  key_hash: string;
}

interface RateLimitCountRow {
  amount: string | number;
  oldest: Date | string | null;
}

interface SupportReceipt {
  reference: string;
  status: 'RECEIVED';
  receivedAt: string;
}

interface SubmitOutcome {
  statusCode: 200 | 201;
  request: SupportReceipt;
}

interface SupportRateScope {
  type: 'EMAIL' | 'IP';
  value: string;
  maximum: 3 | 10;
  hash: string;
}

const SUPPORT_UNAVAILABLE = 'Support requests are temporarily unavailable. Please try again later.';

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private readonly limiterKey: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.limiterKey = config.getOrThrow<string>('app.limiterHmacSecret');
  }

  async submit(input: CreateSupportRequestDto, clientIp: string): Promise<SubmitOutcome> {
    if (isIP(clientIp) === 0) throw this.unavailable();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.dataSource.transaction((manager) => this.persist(manager, input, clientIp));
      } catch (error: unknown) {
        if (error instanceof SupportApiError) throw error;
        if (this.isCollision(error)) {
          let existing: SupportRequestRow | null;
          try {
            existing = await this.findRequest(this.dataSource.manager, input.submissionId, false);
          } catch {
            throw this.unavailable();
          }
          if (existing) return this.resolveExisting(existing, input);
          if (attempt < 2) continue;
        }
        this.logger.error(JSON.stringify({ event: 'support_request.submit', outcome: 'unavailable' }));
        throw this.unavailable();
      }
    }
    throw this.unavailable();
  }

  private async persist(manager: EntityManager, input: CreateSupportRequestDto, clientIp: string): Promise<SubmitOutcome> {
    const existing = await this.findRequest(manager, input.submissionId, true);
    if (existing) return this.resolveExisting(existing, input);

    const scopes = this.makeScopes(input.email, clientIp);
    for (const scope of scopes) {
      await manager.query(
        'INSERT INTO rate_limit_scopes (scope_type, key_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE updated_at = updated_at',
        [scope.type, scope.hash],
      );
    }

    const scopeRows: RateLimitScopeRow[] = [];
    for (const scope of scopes) {
      const rows = await manager.query(
        'SELECT id, scope_type, key_hash FROM rate_limit_scopes WHERE scope_type = ? AND key_hash = ? FOR UPDATE',
        [scope.type, scope.hash],
      ) as RateLimitScopeRow[];
      if (!rows[0]) throw new Error('support rate-limit scope unavailable');
      scopeRows.push(rows[0]);
    }

    const replay = await this.findRequest(manager, input.submissionId, true);
    if (replay) return this.resolveExisting(replay, input);

    const now = new Date();
    const windowStart = new Date(now.getTime() - 3_600_000);
    const retryDelays: number[] = [];
    for (let index = 0; index < scopes.length; index += 1) {
      const row = scopeRows[index];
      const counts = await manager.query(
        `SELECT COUNT(*) AS amount, MIN(occurred_at) AS oldest FROM rate_limit_events WHERE rate_limit_scope_id = ? AND action_group = 'SUPPORT_REQUEST' AND occurred_at > ?`,
        [row.id, windowStart],
      ) as RateLimitCountRow[];
      const count = Number(counts[0]?.amount ?? 0);
      if (count >= scopes[index].maximum) {
        const oldest = this.toEpoch(counts[0]?.oldest, now.getTime());
        retryDelays.push(Math.max(1, Math.ceil((oldest + 3_600_000 - now.getTime()) / 1000)));
      }
    }
    if (retryDelays.length > 0) {
      throw new SupportApiError(
        429,
        'SUPPORT_RATE_LIMITED',
        'Too many support requests. Please try again later.',
        Math.max(...retryDelays),
      );
    }

    const reference = 'SUP-' + randomBytes(12).toString('hex').toUpperCase();
    await manager.query(
      'INSERT INTO support_requests (submission_id, email, subject, message, reference, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [input.submissionId, input.email, input.subject, input.message, reference, 'RECEIVED', now, now],
    );
    for (const row of scopeRows) {
      await manager.query(
      `INSERT INTO rate_limit_events (rate_limit_scope_id, action_group, occurred_at, expires_at) VALUES (?, 'SUPPORT_REQUEST', ?, ?)`,
        [row.id, now, new Date(now.getTime() + 3_600_000)],
      );
      await manager.query('DELETE FROM rate_limit_events WHERE rate_limit_scope_id = ? AND expires_at <= ?', [row.id, now]);
    }
    const created = await this.findRequest(manager, input.submissionId, false);
    if (!created) throw new Error('support request insert was not readable');
    return { statusCode: 201, request: this.toReceipt(created) };
  }

  private makeScopes(email: string, clientIp: string): SupportRateScope[] {
    const scopes: Array<Omit<SupportRateScope, 'hash'>> = [
      { type: 'EMAIL', value: 'SUPPORT_REQUEST|' + email, maximum: 3 },
      { type: 'IP', value: 'SUPPORT_REQUEST|' + clientIp, maximum: 10 },
    ];
    return scopes.map((scope) => ({
      ...scope,
      hash: createHmac('sha256', this.limiterKey).update(scope.type + ':' + scope.value).digest('hex'),
    })).sort((left, right) => (left.type + ':' + left.hash).localeCompare(right.type + ':' + right.hash));
  }

  private async findRequest(manager: EntityManager, submissionId: string, lock: boolean): Promise<SupportRequestRow | null> {
    const lockClause = lock ? ' FOR UPDATE' : '';
    const rows = await manager.query(
      'SELECT submission_id, email, subject, message, reference, status, created_at FROM support_requests WHERE submission_id = ? LIMIT 1' + lockClause,
      [submissionId],
    ) as SupportRequestRow[];
    return rows[0] ?? null;
  }

  private resolveExisting(row: SupportRequestRow, input: CreateSupportRequestDto): SubmitOutcome {
    if (row.email !== input.email || row.subject !== input.subject || row.message !== input.message) {
      throw new SupportApiError(409, 'SUBMISSION_CONFLICT', 'This submission identifier was already used for different content.');
    }
    return { statusCode: 200, request: this.toReceipt(row) };
  }

  private toReceipt(row: SupportRequestRow): SupportReceipt {
    return {
      reference: row.reference,
      status: 'RECEIVED',
      receivedAt: row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at.includes('T') ? row.created_at : row.created_at.replace(' ', 'T') + 'Z').toISOString(),
    };
  }

  private toEpoch(value: Date | string | null | undefined, fallback: number): number {
    if (!value) return fallback;
    const date = value instanceof Date ? value : new Date(value.includes('T') ? value : value.replace(' ', 'T') + 'Z');
    const time = date.getTime();
    return Number.isFinite(time) ? time : fallback;
  }

  private isCollision(error: unknown): boolean {
    if (typeof error !== 'object' || error === null || !('code' in error)) return false;
    const code = (error as { code?: unknown }).code;
    return code === 'ER_DUP_ENTRY' || code === 'ER_LOCK_DEADLOCK' || code === 'ER_LOCK_WAIT_TIMEOUT';
  }

  private unavailable(): SupportApiError {
    return new SupportApiError(503, 'SUPPORT_UNAVAILABLE', SUPPORT_UNAVAILABLE);
  }
}
