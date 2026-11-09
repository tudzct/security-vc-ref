import { Injectable, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RateLimitService } from './rate-limit.service';

@Injectable()
export class RegistrationCleanupService implements OnModuleInit, OnApplicationShutdown {
  private interval: NodeJS.Timeout | undefined;

  constructor(private readonly dataSource: DataSource, private readonly rateLimits: RateLimitService) {}

  async onModuleInit(): Promise<void> {
    await this.run();
    this.interval = setInterval(() => { void this.run(); }, 60 * 60 * 1000);
    this.interval.unref();
  }

  onApplicationShutdown(): void {
    if (this.interval) clearInterval(this.interval);
  }

  private async run(): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `UPDATE pending_registrations
         SET normalized_email = NULL, current_email_key = NULL, full_name = NULL, password_hash = NULL,
             terms_accepted_at = NULL, verification_code_digest = NULL,
             cleanup_eligible_at = COALESCE(cleanup_eligible_at, DATE_ADD(expires_at, INTERVAL 24 HOUR))
         WHERE state IN ('PENDING', 'PENDING_DELIVERY') AND expires_at <= CURRENT_TIMESTAMP(3)
         LIMIT 500`,
      );
      await manager.query('DELETE FROM pending_registrations WHERE cleanup_eligible_at <= CURRENT_TIMESTAMP(3) LIMIT 500');
      await manager.query('DELETE FROM browser_sessions WHERE expires_at <= CURRENT_TIMESTAMP(3) LIMIT 500');
      await this.rateLimits.cleanup(manager);
    });
  }
}
