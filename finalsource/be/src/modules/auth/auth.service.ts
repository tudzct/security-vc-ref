import { HttpException, Injectable, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomInt, randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { hash } from 'bcrypt';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RegisterDto } from './dto/register.dto';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';

type ApiFailure = { status: number; code: string; message: string; extra?: Record<string, unknown> };
type ServiceOutcome<T> = { value: T } | { failure: ApiFailure };

@Injectable()
export class AuthService implements OnApplicationBootstrap, OnModuleDestroy {
  private cleanupTimer?: NodeJS.Timeout;

  constructor(
    private readonly dataSource: DataSource,
    private readonly emailService: VerificationEmailService,
    private readonly rateLimiter: RateLimitService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.cleanupExpiredRecords();
    await this.rateLimiter.cleanup();
    this.cleanupTimer = setInterval(() => {
      void this.cleanupExpiredRecords().catch(() => undefined);
      void this.rateLimiter.cleanup().catch(() => undefined);
    }, 60 * 60_000);
    this.cleanupTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
  }

  async register(input: RegisterDto): Promise<{ message: string; data: Record<string, unknown> }> {
    const now = new Date();
    const registrationId = randomUUID();
    const code = this.newCode();
    const codeVersion = 1;
    const expiresAt = new Date(now.getTime() + 10 * 60_000);
    const resendAvailableAt = new Date(now.getTime() + 60_000);
    const passwordHash = await hash(input.password, 12);
    const codeHash = this.codeDigest(registrationId, codeVersion, code);

    try {
      await this.dataSource.transaction(async (manager) => {
        const active = await manager.findOne(CustomerEntity, { where: { email: input.email }, select: { id: true } });
        if (active) throw this.httpError(409, 'EMAIL_ALREADY_REGISTERED', 'This email is already registered. Please sign in.');
        const previous = await manager.createQueryBuilder(PendingRegistrationEntity, 'pending')
          .setLock('pessimistic_write')
          .where('pending.current_registration_email = :email', { email: input.email })
          .getOne();
        if (previous) {
          this.clearSecrets(previous);
          previous.currentRegistrationEmail = null;
          previous.state = 'INVALIDATED';
          previous.invalidatedAt = now;
          previous.invalidationReason = 'SUPERSEDED';
          previous.cleanupEligibleAt = new Date(now.getTime() + 24 * 60 * 60_000);
          await manager.save(previous);
        }
        const pending = manager.create(PendingRegistrationEntity, {
          id: registrationId,
          currentRegistrationEmail: input.email,
          email: input.email,
          fullName: input.fullName,
          passwordHash,
          termsAcceptedAt: now,
          verificationCodeHash: codeHash,
          issuedAt: now,
          expiresAt,
          verificationAttemptCount: 0,
          codeVersion,
          lastSendAttemptAt: now,
          resendAvailableAt,
          state: 'PENDING_DELIVERY',
        });
        await manager.save(pending);
      });
    } catch (error: unknown) {
      if (this.isDuplicateKey(error)) throw this.httpError(409, 'EMAIL_ALREADY_REGISTERED', 'This email is already registered. Please sign in.');
      throw error;
    }

    try {
      await this.emailService.sendVerificationCode({ recipient: input.email, code, registrationId, codeVersion, expiresAt });
    } catch {
      await this.invalidateDelivery(registrationId, 'DELIVERY_FAILED');
      throw this.httpError(503, 'VERIFICATION_DELIVERY_FAILED', 'Unable to send the verification email. Please try again.');
    }

    const result = await this.dataSource.transaction(async (manager) => {
      const update = await manager.createQueryBuilder()
        .update(PendingRegistrationEntity)
        .set({ state: 'PENDING' })
        .where('id = :registrationId AND state = :state AND code_version = :codeVersion AND current_registration_email = :email AND expires_at > :now', {
          registrationId, state: 'PENDING_DELIVERY', codeVersion, email: input.email, now: new Date(),
        })
        .execute();
      return update.affected ?? 0;
    });
    if (result === 0) {
      await this.invalidateDelivery(registrationId, 'DELIVERY_SUPERSEDED');
      throw this.httpError(503, 'VERIFICATION_DELIVERY_FAILED', 'Unable to send the verification email. Please try again.');
    }

    return {
      message: 'Verification email sent. Please check your inbox.',
      data: { registrationId, email: input.email, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: expiresAt.toISOString(), resendAvailableAt: resendAvailableAt.toISOString() },
    };
  }

  async verify(registrationId: string, code: string): Promise<{ message: string; data: Record<string, unknown> }> {
    const outcome = await this.dataSource.transaction(async (manager): Promise<ServiceOutcome<Record<string, unknown>>> => {
      const pending = await manager.createQueryBuilder(PendingRegistrationEntity, 'pending')
        .setLock('pessimistic_write')
        .where('pending.id = :registrationId', { registrationId })
        .getOne();
      const stateFailure = this.stateFailure(pending);
      if (stateFailure) return { failure: stateFailure };
      if (!pending) return { failure: this.failure(404, 'REGISTRATION_NOT_FOUND', 'Registration not found. Please register again.') };
      if (!pending.verificationCodeHash || !pending.passwordHash || !pending.email || !pending.fullName || !pending.termsAcceptedAt) {
        return { failure: this.failure(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.') };
      }
      const expected = Buffer.from(pending.verificationCodeHash, 'hex');
      const received = Buffer.from(this.codeDigest(registrationId, pending.codeVersion, code), 'hex');
      if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
        pending.verificationAttemptCount += 1;
        if (pending.verificationAttemptCount >= 5) {
          pending.verificationAttemptCount = 5;
          pending.state = 'INVALIDATED';
          pending.invalidatedAt = new Date();
          pending.invalidationReason = 'ATTEMPTS_EXHAUSTED';
          pending.cleanupEligibleAt = new Date(pending.invalidatedAt.getTime() + 24 * 60 * 60_000);
          this.clearSecrets(pending);
        }
        await manager.save(pending);
        return { failure: this.failure(pending.verificationAttemptCount >= 5 ? 409 : 400,
          pending.verificationAttemptCount >= 5 ? 'VERIFICATION_ATTEMPTS_EXHAUSTED' : 'INVALID_VERIFICATION_CODE',
          pending.verificationAttemptCount >= 5 ? 'Too many incorrect verification attempts. Please register again.' : 'The verification code is incorrect.') };
      }

      const customer = manager.create(CustomerEntity, {
        id: randomUUID(),
        fullName: pending.fullName,
        email: pending.email,
        passwordHash: pending.passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        termsAcceptedAt: pending.termsAcceptedAt,
      });
      await manager.save(customer);
      const consumedAt = new Date();
      pending.state = 'CONSUMED';
      pending.consumedAt = consumedAt;
      pending.cleanupEligibleAt = new Date(consumedAt.getTime() + 24 * 60 * 60_000);
      pending.currentRegistrationEmail = null;
      this.clearSecrets(pending);
      await manager.save(pending);
      return { value: { id: customer.id, fullName: customer.fullName, email: customer.email, status: customer.status, emailVerified: true } };
    });

    if ('failure' in outcome) throw this.toHttpException(outcome.failure);
    return { message: 'Email verified successfully. Please sign in.', data: { user: outcome.value } };
  }

  async resend(registrationId: string): Promise<{ message: string; data: Record<string, unknown> }> {
    const now = new Date();
    const outcome = await this.dataSource.transaction(async (manager): Promise<ServiceOutcome<{ email: string; code: string; codeVersion: number; expiresAt: Date; resendAvailableAt: Date }>> => {
      const pending = await manager.createQueryBuilder(PendingRegistrationEntity, 'pending')
        .setLock('pessimistic_write')
        .where('pending.id = :registrationId', { registrationId })
        .getOne();
      const stateFailure = this.stateFailure(pending);
      if (stateFailure) return { failure: stateFailure };
      if (!pending) return { failure: this.failure(404, 'REGISTRATION_NOT_FOUND', 'Registration not found. Please register again.') };
      if (pending.resendAvailableAt && pending.resendAvailableAt.getTime() > now.getTime()) {
        return { failure: this.failure(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests. Please try again later.', { retryAfterSeconds: Math.ceil((pending.resendAvailableAt.getTime() - now.getTime()) / 1000) }) };
      }
      if (!pending.email || !pending.verificationCodeHash) {
        return { failure: this.failure(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.') };
      }
      let code = this.newCode();
      const version = pending.codeVersion + 1;
      while (this.codeDigest(registrationId, pending.codeVersion, code) === pending.verificationCodeHash) code = this.newCode();
      pending.codeVersion = version;
      pending.verificationCodeHash = this.codeDigest(registrationId, version, code);
      pending.state = 'PENDING_DELIVERY';
      pending.lastSendAttemptAt = now;
      pending.resendAvailableAt = new Date(now.getTime() + 60_000);
      await manager.save(pending);
      return { value: { email: pending.email, code, codeVersion: version, expiresAt: pending.expiresAt, resendAvailableAt: pending.resendAvailableAt } };
    });

    if ('failure' in outcome) throw this.toHttpException(outcome.failure);
    const send = outcome.value;
    try {
      await this.emailService.sendVerificationCode({ recipient: send.email, code: send.code, registrationId, codeVersion: send.codeVersion, expiresAt: send.expiresAt });
    } catch {
      await this.invalidateDelivery(registrationId, 'DELIVERY_FAILED');
      throw this.httpError(503, 'VERIFICATION_DELIVERY_FAILED', 'Unable to send the verification email. Please try again.');
    }

    const affected = await this.dataSource.transaction(async (manager) => (await manager.createQueryBuilder()
      .update(PendingRegistrationEntity)
      .set({ state: 'PENDING' })
      .where('id = :registrationId AND state = :state AND code_version = :codeVersion AND expires_at > :now', {
        registrationId, state: 'PENDING_DELIVERY', codeVersion: send.codeVersion, now: new Date(),
      })
      .execute()).affected ?? 0);
    if (affected === 0) {
      await this.invalidateDelivery(registrationId, 'DELIVERY_SUPERSEDED');
      throw this.httpError(410, 'VERIFICATION_EXPIRED', 'Your verification code has expired. Please register again.');
    }
    return {
      message: 'Verification code resent. Please check your inbox.',
      data: { registrationId, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: send.expiresAt.toISOString(), resendAvailableAt: send.resendAvailableAt.toISOString() },
    };
  }

  async cleanupExpiredRecords(): Promise<void> {
    const now = new Date();
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `UPDATE pending_registrations SET state = 'INVALIDATED', invalidated_at = COALESCE(invalidated_at, expires_at), invalidation_reason = COALESCE(invalidation_reason, 'EXPIRED'), current_registration_email = NULL, full_name = NULL, email = NULL, password_hash = NULL, verification_code_hash = NULL, terms_accepted_at = NULL, cleanup_eligible_at = COALESCE(cleanup_eligible_at, DATE_ADD(expires_at, INTERVAL 24 HOUR)), updated_at = CURRENT_TIMESTAMP(3) WHERE expires_at <= ? AND state IN ('PENDING', 'PENDING_DELIVERY')`,
        [now],
      );
      await manager.query('DELETE FROM pending_registrations WHERE cleanup_eligible_at IS NOT NULL AND cleanup_eligible_at <= ?', [now]);
    });
  }

  private stateFailure(pending: PendingRegistrationEntity | null): ApiFailure | null {
    if (!pending) return null;
    if (pending.state === 'CONSUMED') return this.failure(409, 'ALREADY_VERIFIED', 'This email has already been verified. Please sign in.');
    if (pending.state === 'INVALIDATED') {
      if (pending.invalidationReason === 'ATTEMPTS_EXHAUSTED') return this.failure(409, 'VERIFICATION_ATTEMPTS_EXHAUSTED', 'Too many incorrect verification attempts. Please register again.');
      if (pending.invalidationReason === 'EXPIRED') return this.failure(410, 'VERIFICATION_EXPIRED', 'Your verification code has expired. Please register again.');
      return this.failure(404, 'REGISTRATION_NOT_FOUND', 'Registration not found. Please register again.');
    }
    if (pending.expiresAt.getTime() <= Date.now()) return this.failure(410, 'VERIFICATION_EXPIRED', 'Your verification code has expired. Please register again.');
    if (pending.state === 'PENDING_DELIVERY') return this.failure(409, 'VERIFICATION_NOT_READY', 'Verification email is not ready. Please try again shortly.');
    if (pending.verificationAttemptCount >= 5) return this.failure(409, 'VERIFICATION_ATTEMPTS_EXHAUSTED', 'Too many incorrect verification attempts. Please register again.');
    return null;
  }

  private async invalidateDelivery(registrationId: string, reason: string): Promise<void> {
    const now = new Date();
    await this.dataSource.transaction(async (manager) => {
      const pending = await manager.createQueryBuilder(PendingRegistrationEntity, 'pending')
        .setLock('pessimistic_write')
        .where('pending.id = :registrationId', { registrationId })
        .getOne();
      if (!pending || pending.state !== 'PENDING_DELIVERY') return;
      pending.state = 'INVALIDATED';
      pending.invalidatedAt = now;
      pending.invalidationReason = reason;
      pending.cleanupEligibleAt = new Date(now.getTime() + 24 * 60 * 60_000);
      pending.currentRegistrationEmail = null;
      this.clearSecrets(pending);
      await manager.save(pending);
    });
  }

  private clearSecrets(pending: PendingRegistrationEntity): void {
    pending.email = null;
    pending.fullName = null;
    pending.passwordHash = null;
    pending.verificationCodeHash = null;
    pending.termsAcceptedAt = null;
  }

  private codeDigest(registrationId: string, version: number, code: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    return createHmac('sha256', secret).update(`verification:${registrationId}:${version}:${code}`).digest('hex');
  }

  private newCode(): string {
    return String(randomInt(0, 1_000_000)).padStart(6, '0');
  }

  private failure(status: number, code: string, message: string, extra?: Record<string, unknown>): ApiFailure {
    return { status, code, message, extra };
  }

  private httpError(status: number, code: string, message: string, extra?: Record<string, unknown>): HttpException {
    return new HttpException({ code, message, ...extra }, status);
  }

  private toHttpException(failure: ApiFailure): HttpException {
    return this.httpError(failure.status, failure.code, failure.message, failure.extra);
  }

  private isDuplicateKey(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) return false;
    if ('code' in error && error.code === 'ER_DUP_ENTRY') return true;
    return 'driverError' in error && typeof error.driverError === 'object' && error.driverError !== null && 'code' in error.driverError && error.driverError.code === 'ER_DUP_ENTRY';
  }
}
