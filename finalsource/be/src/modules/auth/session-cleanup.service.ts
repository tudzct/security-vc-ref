import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { CustomerSession } from './auth.entities';

@Injectable()
export class SessionCleanupService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(SessionCleanupService.name);
  private timer?: ReturnType<typeof setInterval>;

  constructor(@InjectRepository(CustomerSession) private readonly sessions: Repository<CustomerSession>) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.cleanup();
    this.timer = setInterval(() => void this.cleanup(), 60 * 60 * 1000);
    this.timer.unref();
  }

  onApplicationShutdown(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private async cleanup(): Promise<void> {
    try {
      await this.sessions.delete({ expiresAt: LessThanOrEqual(new Date()) });
    } catch {
      this.logger.error({ event: 'session_cleanup_failed', outcome: 'failure' });
    }
  }
}
