import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcrypt';
import { DataSource, EntityManager } from 'typeorm';
import { authError, AuthHttpException } from './auth-error';
import { AuthCryptoService } from './auth-crypto.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthSessionEntity } from './entities/auth-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PasswordRecoveryRequestEntity } from './entities/password-recovery-request.entity';
import { RateLimitService } from './rate-limit.service';
import { SecurityEventLogger } from './security-event-logger.service';

export interface ChangePasswordPublicData { readonly requiresSignIn: true }

@Injectable()
export class ChangePasswordService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly limiter: RateLimitService,
    private readonly crypto: AuthCryptoService,
    private readonly config: ConfigService,
    private readonly securityEvents: SecurityEventLogger,
  ) {}

  async admit(customerId: string, ip: string): Promise<void> {
    try {
      await this.limiter.admit([
        { scope: 'PASSWORD_CHANGE_ACCOUNT', subject: customerId, domain: 'account', maximum: this.config.getOrThrow<number>('app.passwordChangeAccountMaxAttempts'), windowSeconds: this.config.getOrThrow<number>('app.passwordChangeRateLimitWindowSeconds') },
        { scope: 'PASSWORD_CHANGE_IP', subject: ip, domain: 'ip', maximum: this.config.getOrThrow<number>('app.passwordChangeIpMaxAttempts'), windowSeconds: this.config.getOrThrow<number>('app.passwordChangeRateLimitWindowSeconds') },
      ]);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 429) {
        const body = error.getResponse();
        const retryAfter = typeof body === 'object' && body !== null && 'retryAfterSeconds' in body && typeof body.retryAfterSeconds === 'number' ? body.retryAfterSeconds : 1;
        throw authError.passwordChangeRateLimited(retryAfter);
      }
      this.securityEvents.record('PASSWORD_CHANGE', 'FAILED', 'RATE_LIMIT_UNAVAILABLE');
      throw authError.passwordChangeUnavailable();
    }
  }

  async change(customerId: string, sessionToken: string, dto: ChangePasswordDto): Promise<ChangePasswordPublicData> {
    this.validate(dto);
    let passwordHash: string;
    try { passwordHash = await hash(dto.newPassword, this.config.getOrThrow<number>('app.bcryptWorkFactor')); }
    catch { this.securityEvents.record('PASSWORD_CHANGE', 'FAILED', 'PASSWORD_HASH_UNAVAILABLE'); throw authError.internal(); }

    try {
      const outcome = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
        const customer = await this.lockCustomerWithPassword(manager, customerId);
        const session = await manager.getRepository(AuthSessionEntity).createQueryBuilder('session')
          .setLock('pessimistic_read')
          .where('session.customerId = :customerId', { customerId })
          .andWhere('session.tokenDigest = :tokenDigest', { tokenDigest: this.crypto.digestSubject('session', sessionToken) })
          .andWhere('session.expiresAt > :now', { now: new Date() })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt || !session) return { error: authError.passwordChangeUnauthenticated() } as const;
        if (!(await compare(dto.currentPassword, customer.passwordHash))) return { error: authError.currentPasswordIncorrect() } as const;
        const now = new Date();
        const outstanding = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('recovery')
          .setLock('pessimistic_write')
          .where('recovery.customerId = :customerId', { customerId })
          .andWhere('recovery.state IN (:...states)', { states: ['PENDING_DELIVERY', 'ACTIVE'] })
          .getMany();
        customer.passwordHash = passwordHash;
        await manager.save(customer);
        for (const recovery of outstanding) {
          recovery.state = 'INVALIDATED';
          recovery.currentCustomerId = null;
          recovery.invalidatedAt = now;
          recovery.invalidationReason = 'PASSWORD_CHANGE';
          recovery.cleanupEligibleAt = new Date(now.getTime() + this.config.getOrThrow<number>('app.recoveryRetentionSeconds') * 1000);
        }
        if (outstanding.length > 0) await manager.save(outstanding);
        await manager.getRepository(AuthSessionEntity).delete({ customerId });
        return { success: true } as const;
      });
      if ('error' in outcome) {
        const transactionError: unknown = outcome.error;
        if (transactionError instanceof Error) throw transactionError;
        throw authError.passwordChangeUnavailable();
      }
    } catch (error: unknown) {
      if (error instanceof AuthHttpException) { this.securityEvents.record('PASSWORD_CHANGE', 'REJECTED', error.code); throw error; }
      this.securityEvents.record('PASSWORD_CHANGE', 'FAILED', 'TRANSACTION_UNAVAILABLE');
      throw authError.passwordChangeUnavailable();
    }
    this.securityEvents.record('PASSWORD_CHANGE', 'SUCCESS', 'PASSWORD_SESSIONS_AND_RECOVERY_REPLACED');
    return { requiresSignIn: true };
  }

  private validate(dto: ChangePasswordDto): void {
    const errors: Record<string, string[]> = {};
    if (dto.currentPassword.length === 0 || Buffer.byteLength(dto.currentPassword, 'utf8') > 72) errors.currentPassword = ['Current password must be nonempty and at most 72 UTF-8 bytes.'];
    if (Array.from(dto.newPassword).length < 8 || Buffer.byteLength(dto.newPassword, 'utf8') > 72) errors.newPassword = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (Array.from(dto.confirmPassword).length < 8 || Buffer.byteLength(dto.confirmPassword, 'utf8') > 72) errors.confirmPassword = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (dto.newPassword === dto.currentPassword) errors.newPassword = ['Choose a different new password.'];
    if (dto.confirmPassword !== dto.newPassword) errors.confirmPassword = ['Passwords do not match.'];
    if (Object.keys(errors).length > 0) throw authError.validation(errors);
  }

  private lockCustomerWithPassword(manager: EntityManager, customerId: string): Promise<CustomerEntity | null> {
    return manager.getRepository(CustomerEntity).createQueryBuilder('customer').addSelect('customer.passwordHash').setLock('pessimistic_write').where('customer.id = :customerId', { customerId }).getOne();
  }
}
