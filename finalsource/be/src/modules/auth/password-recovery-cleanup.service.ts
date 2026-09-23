import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { PasswordRecoveryRequest } from './auth.entities';

@Injectable()
export class PasswordRecoveryCleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PasswordRecoveryCleanupService.name);
  private timer?: NodeJS.Timeout;
  constructor(@InjectRepository(PasswordRecoveryRequest) private readonly requests: Repository<PasswordRecoveryRequest>) {}
  onModuleInit(): void { void this.cleanup(); this.timer = setInterval(() => void this.cleanup(), 60 * 60 * 1000); this.timer.unref(); }
  onModuleDestroy(): void { if (this.timer) clearInterval(this.timer); }
  private async cleanup(): Promise<void> { try { await this.requests.delete({ cleanupEligibleAt: LessThanOrEqual(new Date()) }); } catch { this.logger.warn('Password recovery cleanup failed'); } }
}
