import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { authError } from './auth-error';
import { AuthCryptoService } from './auth-crypto.service';
import { AuthRateLimitEventEntity } from './entities/auth-rate-limit-event.entity';
import { AuthRateLimitSubjectEntity, RateLimitScope } from './entities/auth-rate-limit-subject.entity';
import { SecurityEventLogger } from './security-event-logger.service';

export interface LimitRequest {
  readonly scope: RateLimitScope;
  readonly subject: string;
  readonly domain: 'account' | 'email' | 'ip' | 'registration' | 'recovery';
  readonly maximum: number;
  readonly windowSeconds: number;
}

@Injectable()
export class RateLimitService {
  constructor(private readonly dataSource: DataSource, private readonly crypto: AuthCryptoService, private readonly securityEvents: SecurityEventLogger) {}

  async admit(requests: readonly LimitRequest[]): Promise<void> {
    const normalized = requests.map((item) => ({ ...item, subjectHash: this.crypto.digestSubject(item.domain, item.subject) })).sort((a, b) => `${a.scope}:${a.subjectHash}`.localeCompare(`${b.scope}:${b.subjectHash}`));
    const countsRejectedAttempts = normalized.some((item) => item.scope === 'LOGIN_EMAIL' || item.scope === 'LOGIN_IP');
    const waits = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const now = new Date();
      const waits: number[] = [];
      for (const item of normalized) {
        await this.lockSubject(manager, item.scope, item.subjectHash);
        const cutoff = new Date(now.getTime() - item.windowSeconds * 1000);
        const events = await manager.getRepository(AuthRateLimitEventEntity).createQueryBuilder('event')
          .where('event.scope = :scope', { scope: item.scope })
          .andWhere('event.subjectHash = :subjectHash', { subjectHash: item.subjectHash })
          .andWhere('event.occurredAt > :cutoff', { cutoff })
          .orderBy('event.occurredAt', 'ASC')
          .getMany();
        if (events.length >= item.maximum) {
          const releaseAt = events[events.length - item.maximum].occurredAt.getTime() + item.windowSeconds * 1000;
          waits.push(Math.max(1, Math.ceil((releaseAt - now.getTime()) / 1000)));
        }
      }
      if (waits.length > 0) {
        this.securityEvents.record('AUTH_RATE_LIMIT', 'BLOCKED', 'LIMIT_EXCEEDED');
        if (!countsRejectedAttempts) throw authError.rateLimited(Math.max(...waits));
      }
      await manager.getRepository(AuthRateLimitEventEntity).save(normalized.map((item) => ({ scope: item.scope, subjectHash: item.subjectHash, occurredAt: now })));
      return waits;
    });
    if (waits.length > 0) throw authError.loginRateLimited(Math.max(...waits));
  }

  private async lockSubject(manager: EntityManager, scope: RateLimitScope, subjectHash: string): Promise<void> {
    await manager.createQueryBuilder().insert().into(AuthRateLimitSubjectEntity).values({ scope, subjectHash }).orIgnore().execute();
    await manager.getRepository(AuthRateLimitSubjectEntity).createQueryBuilder('subject').setLock('pessimistic_write')
      .where('subject.scope = :scope', { scope }).andWhere('subject.subjectHash = :subjectHash', { subjectHash }).getOneOrFail();
  }
}
