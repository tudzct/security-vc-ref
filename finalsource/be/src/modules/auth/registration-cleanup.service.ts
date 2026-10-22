import { Injectable, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { DataSource, LessThanOrEqual } from 'typeorm';
import { AuthRateLimitEventEntity } from './entities/auth-rate-limit-event.entity';
import { AuthRateLimitSubjectEntity } from './entities/auth-rate-limit-subject.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';

@Injectable()
export class RegistrationCleanupService implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer?: NodeJS.Timeout;

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.run();
    this.timer = setInterval(() => void this.run(), 60 * 60 * 1000);
    this.timer.unref();
  }

  onApplicationShutdown(): void {
    if (this.timer) clearInterval(this.timer);
  }

  async run(): Promise<void> {
    await this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const now = new Date();
      const expired = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('registration')
        .setLock('pessimistic_write').addSelect(['registration.normalizedEmail', 'registration.fullName', 'registration.passwordHash', 'registration.verificationCodeDigest'])
        .where('registration.expiresAt <= :now', { now }).andWhere('registration.secretsErasedAt IS NULL').take(100).getMany();
      for (const registration of expired) {
        registration.state = 'INVALIDATED';
        registration.invalidationReason = registration.invalidationReason ?? 'EXPIRED';
        registration.invalidatedAt = registration.invalidatedAt ?? now;
        registration.cleanupEligibleAt = registration.cleanupEligibleAt ?? new Date(registration.expiresAt.getTime() + 24 * 60 * 60 * 1000);
        registration.normalizedEmail = null;
        registration.currentEmailKey = null;
        registration.fullName = null;
        registration.passwordHash = null;
        registration.termsAcceptedAt = null;
        registration.verificationCodeDigest = null;
        registration.secretsErasedAt = now;
      }
      await manager.save(expired);
      await manager.getRepository(PendingRegistrationEntity).delete({ cleanupEligibleAt: LessThanOrEqual(now) });
      await manager.getRepository(AuthRateLimitEventEntity).delete({ occurredAt: LessThanOrEqual(new Date(now.getTime() - 15 * 60 * 1000)) });
      await manager.createQueryBuilder().delete().from(AuthRateLimitSubjectEntity).where('NOT EXISTS (SELECT 1 FROM auth_rate_limit_events e WHERE e.scope = auth_rate_limit_subjects.scope AND e.subject_hash = auth_rate_limit_subjects.subject_hash)').execute();
    });
  }
}
