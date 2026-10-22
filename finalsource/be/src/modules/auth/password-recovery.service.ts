import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import { randomBytes, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, LessThanOrEqual, Repository } from 'typeorm';
import { authError, AuthHttpException } from './auth-error';
import { AuthCryptoService } from './auth-crypto.service';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AuthSessionEntity } from './entities/auth-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PasswordRecoveryInvalidationReason, PasswordRecoveryRequestEntity } from './entities/password-recovery-request.entity';
import { RateLimitService } from './rate-limit.service';
import { SecurityEventLogger } from './security-event-logger.service';
import { VerificationEmailService } from './verification-email.service';

export interface RecoveryRequestPublicData {
  readonly status: 'REQUEST_ACCEPTED';
}

export interface PasswordResetPublicData {
  readonly status: 'PASSWORD_RESET';
}

@Injectable()
export class PasswordRecoveryService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(CustomerEntity) private readonly customers: Repository<CustomerEntity>,
    @InjectRepository(PasswordRecoveryRequestEntity) private readonly recoveryRequests: Repository<PasswordRecoveryRequestEntity>,
    private readonly crypto: AuthCryptoService,
    private readonly limiter: RateLimitService,
    private readonly emailService: VerificationEmailService,
    private readonly securityEvents: SecurityEventLogger,
    private readonly config: ConfigService,
  ) {}

  async request(email: string, ip: string): Promise<RecoveryRequestPublicData> {
    await this.admitRecoveryLimits([
      {
        scope: 'RECOVERY_EMAIL', subject: email, domain: 'email',
        maximum: this.config.getOrThrow<number>('app.recoveryEmailMaxAttempts'),
        windowSeconds: this.config.getOrThrow<number>('app.recoveryRateLimitWindowSeconds'),
      },
      {
        scope: 'RECOVERY_REQUEST_IP', subject: ip, domain: 'ip',
        maximum: this.config.getOrThrow<number>('app.recoveryRequestIpMaxAttempts'),
        windowSeconds: this.config.getOrThrow<number>('app.recoveryRateLimitWindowSeconds'),
      },
    ]);

    let customer: CustomerEntity | null;
    try {
      customer = await this.customers.findOneBy({ email });
    } catch {
      this.securityEvents.record('PASSWORD_RECOVERY_REQUEST', 'FAILED', 'CUSTOMER_LOOKUP_UNAVAILABLE');
      throw authError.recoveryServiceUnavailable();
    }
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      this.securityEvents.record('PASSWORD_RECOVERY_REQUEST', 'SUCCESS', 'GENERIC_ACCEPTANCE');
      return { status: 'REQUEST_ACCEPTED' };
    }
    const eligibleCustomer = customer;

    const rawToken = randomBytes(32).toString('base64url');
    const tokenDigest = this.crypto.digestSubject('recovery', rawToken);
    const requestId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.config.getOrThrow<number>('app.recoveryTokenLifetimeSeconds') * 1000);
    const cleanupEligibleAt = new Date(expiresAt.getTime() + this.config.getOrThrow<number>('app.recoveryRetentionSeconds') * 1000);

    try {
      const created = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
        const lockedCustomer = await this.lockCustomer(manager, eligibleCustomer.id);
        if (!lockedCustomer || lockedCustomer.status !== 'ACTIVE' || !lockedCustomer.emailVerifiedAt) return false;
        const current = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('recovery')
          .setLock('pessimistic_write')
          .where('recovery.currentCustomerId = :customerId', { customerId: lockedCustomer.id })
          .getOne();
        if (current) {
          this.invalidate(current, now, 'SUPERSEDED');
          await manager.save(current);
        }
        await manager.save(manager.create(PasswordRecoveryRequestEntity, {
          id: requestId,
          customerId: lockedCustomer.id,
          currentCustomerId: lockedCustomer.id,
          tokenDigest,
          state: 'PENDING_DELIVERY',
          issuedAt: now,
          expiresAt,
          consumedAt: null,
          invalidatedAt: null,
          invalidationReason: null,
          cleanupEligibleAt,
        }));
        return true;
      });
      if (!created) return { status: 'REQUEST_ACCEPTED' };
    } catch {
      this.securityEvents.record('PASSWORD_RECOVERY_REQUEST', 'FAILED', 'PERSISTENCE_UNAVAILABLE');
      throw authError.recoveryServiceUnavailable();
    }

    const delivery = await this.emailService.sendPasswordRecovery(email, rawToken, requestId);
    try {
      await this.finalizeDelivery(requestId, delivery.accepted, delivery.uncertain);
    } catch {
      this.securityEvents.record('PASSWORD_RECOVERY_DELIVERY', 'FAILED', 'FINALIZATION_UNAVAILABLE');
    }
    this.securityEvents.record('PASSWORD_RECOVERY_REQUEST', 'SUCCESS', 'GENERIC_ACCEPTANCE');
    return { status: 'REQUEST_ACCEPTED' };
  }

  async reset(dto: ResetPasswordDto, ip: string): Promise<PasswordResetPublicData> {
    this.validatePassword(dto);
    await this.admitRecoveryLimits([
      {
        scope: 'RECOVERY_TOKEN', subject: dto.recoveryCode, domain: 'recovery',
        maximum: this.config.getOrThrow<number>('app.recoveryTokenMaxAttempts'),
        windowSeconds: this.config.getOrThrow<number>('app.recoveryRateLimitWindowSeconds'),
      },
      {
        scope: 'RECOVERY_RESET_IP', subject: ip, domain: 'ip',
        maximum: this.config.getOrThrow<number>('app.recoveryResetIpMaxAttempts'),
        windowSeconds: this.config.getOrThrow<number>('app.recoveryRateLimitWindowSeconds'),
      },
    ]);

    const tokenDigest = this.crypto.digestSubject('recovery', dto.recoveryCode);
    let probe: PasswordRecoveryRequestEntity | null;
    try {
      probe = await this.recoveryRequests.createQueryBuilder('recovery')
        .where('recovery.tokenDigest = :tokenDigest', { tokenDigest })
        .getOne();
    } catch {
      this.securityEvents.record('PASSWORD_RESET', 'FAILED', 'RECOVERY_LOOKUP_UNAVAILABLE');
      throw authError.recoveryServiceUnavailable();
    }
    if (!probe) {
      this.securityEvents.record('PASSWORD_RESET', 'REJECTED', 'INVALID_RECOVERY_LINK');
      throw authError.invalidRecoveryLink();
    }

    let passwordHash: string;
    try {
      passwordHash = await hash(dto.password, this.config.getOrThrow<number>('app.bcryptWorkFactor'));
    } catch {
      this.securityEvents.record('PASSWORD_RESET', 'FAILED', 'PASSWORD_HASH_UNAVAILABLE');
      throw authError.internal();
    }

    try {
      const outcome = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
        const customer = await this.lockCustomer(manager, probe.customerId);
        const recovery = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('recovery')
          .setLock('pessimistic_write')
          .where('recovery.id = :id', { id: probe.id })
          .andWhere('recovery.tokenDigest = :tokenDigest', { tokenDigest })
          .getOne();
        if (!recovery) return { error: authError.invalidRecoveryLink() } as const;
        if (recovery.state !== 'ACTIVE' || recovery.currentCustomerId !== recovery.customerId) return { error: authError.invalidRecoveryLink() } as const;
        const currentTime = new Date();
        if (recovery.expiresAt.getTime() <= currentTime.getTime()) return { error: authError.recoveryLinkExpired() } as const;
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
          this.invalidate(recovery, currentTime, 'ACCOUNT_INELIGIBLE');
          await manager.save(recovery);
          return { error: authError.invalidRecoveryLink() } as const;
        }

        customer.passwordHash = passwordHash;
        recovery.state = 'CONSUMED';
        recovery.currentCustomerId = null;
        recovery.consumedAt = currentTime;
        recovery.invalidatedAt = null;
        recovery.invalidationReason = null;
        recovery.cleanupEligibleAt = new Date(currentTime.getTime() + this.config.getOrThrow<number>('app.recoveryRetentionSeconds') * 1000);
        await manager.save(customer);
        await manager.save(recovery);

        const outstanding = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('other')
          .setLock('pessimistic_write')
          .where('other.customerId = :customerId', { customerId: customer.id })
          .andWhere('other.id <> :id', { id: recovery.id })
          .andWhere('other.state IN (:...states)', { states: ['PENDING_DELIVERY', 'ACTIVE'] })
          .getMany();
        for (const other of outstanding) this.invalidate(other, currentTime, 'PASSWORD_RESET');
        if (outstanding.length > 0) await manager.save(outstanding);
        await manager.getRepository(AuthSessionEntity).delete({ customerId: customer.id });
        return { success: true } as const;
      });
      if ('error' in outcome) throw outcome.error!;
    } catch (error: unknown) {
      if (error instanceof AuthHttpException) {
        this.securityEvents.record('PASSWORD_RESET', 'REJECTED', error.code);
        throw error;
      }
      this.securityEvents.record('PASSWORD_RESET', 'FAILED', 'TRANSACTION_UNAVAILABLE');
      throw authError.recoveryServiceUnavailable();
    }

    this.securityEvents.record('PASSWORD_RESET', 'SUCCESS', 'PASSWORD_AND_SESSIONS_REPLACED');
    return { status: 'PASSWORD_RESET' };
  }

  async deleteExpiredRecords(): Promise<void> {
    await this.recoveryRequests.delete({ cleanupEligibleAt: LessThanOrEqual(new Date()) });
  }

  private async admitRecoveryLimits(requests: Parameters<RateLimitService['admit']>[0]): Promise<void> {
    try {
      await this.limiter.admit(requests);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 429) {
        const body = error.getResponse();
        const retryAfter = typeof body === 'object' && body !== null && 'retryAfterSeconds' in body && typeof body.retryAfterSeconds === 'number' ? body.retryAfterSeconds : 1;
        throw authError.recoveryRateLimited(retryAfter);
      }
      this.securityEvents.record('PASSWORD_RECOVERY_REQUEST', 'FAILED', 'RATE_LIMIT_UNAVAILABLE');
      throw authError.recoveryServiceUnavailable();
    }
  }

  private validatePassword(dto: ResetPasswordDto): void {
    const errors: Record<string, string[]> = {};
    if (Array.from(dto.password).length < 8 || Buffer.byteLength(dto.password, 'utf8') > 72) errors.password = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (dto.confirmPassword !== dto.password) errors.confirmPassword = ['Passwords do not match.'];
    if (Object.keys(errors).length > 0) throw authError.validation(errors);
  }

  private async lockCustomer(manager: EntityManager, customerId: string): Promise<CustomerEntity | null> {
    return manager.getRepository(CustomerEntity).createQueryBuilder('customer')
      .setLock('pessimistic_write')
      .where('customer.id = :customerId', { customerId })
      .getOne();
  }

  private async finalizeDelivery(requestId: string, accepted: boolean, uncertain: boolean): Promise<void> {
    await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const recovery = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('recovery')
        .setLock('pessimistic_write')
        .where('recovery.id = :requestId', { requestId })
        .getOne();
      if (!recovery || recovery.state !== 'PENDING_DELIVERY' || !recovery.currentCustomerId) return;
      if (accepted && recovery.expiresAt.getTime() > Date.now()) {
        recovery.state = 'ACTIVE';
        await manager.save(recovery);
        this.securityEvents.record('PASSWORD_RECOVERY_DELIVERY', 'SUCCESS', 'LINK_ACCEPTED');
        return;
      }
      this.invalidate(recovery, new Date(), uncertain ? 'DELIVERY_UNCERTAIN' : 'DELIVERY_FAILED');
      await manager.save(recovery);
      this.securityEvents.record('PASSWORD_RECOVERY_DELIVERY', 'FAILED', uncertain ? 'DELIVERY_UNCERTAIN' : 'DELIVERY_FAILED');
    });
  }

  private invalidate(recovery: PasswordRecoveryRequestEntity, now: Date, reason: PasswordRecoveryInvalidationReason): void {
    recovery.state = 'INVALIDATED';
    recovery.currentCustomerId = null;
    recovery.invalidatedAt = now;
    recovery.invalidationReason = reason;
    recovery.cleanupEligibleAt = new Date(now.getTime() + this.config.getOrThrow<number>('app.recoveryRetentionSeconds') * 1000);
  }
}
