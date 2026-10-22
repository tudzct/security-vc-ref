import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { PasswordRecoveryService } from './password-recovery.service';

@Injectable()
export class PasswordRecoveryCleanupService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(PasswordRecoveryCleanupService.name);
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly recovery: PasswordRecoveryService) {}

  onApplicationBootstrap(): void {
    void this.cleanup();
    this.interval = setInterval(() => void this.cleanup(), 60 * 60 * 1000);
    this.interval.unref();
  }

  onApplicationShutdown(): void {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }

  private async cleanup(): Promise<void> {
    try {
      await this.recovery.deleteExpiredRecords();
    } catch {
      this.logger.warn('Password recovery cleanup could not complete.');
    }
  }
}
