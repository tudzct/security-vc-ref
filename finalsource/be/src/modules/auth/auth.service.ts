import { HttpException, Injectable, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomBytes, randomInt, randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { compare, hash } from 'bcrypt';
import type { Request, Response } from 'express';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';
import { RecoveryLinkEntity } from './entities/recovery-link.entity';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

type ApiFailure = { status: number; code: string; message: string; extra?: Record<string, unknown> };
type ServiceOutcome<T> = { value: T } | { failure: ApiFailure };
type SessionClaims = { sub: string; exp: number; iatMs?: number };
const SESSION_COOKIE = 'clicon_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

@Injectable()
export class AuthService implements OnApplicationBootstrap, OnModuleDestroy {
  private cleanupTimer?: NodeJS.Timeout;

  constructor(
    private readonly dataSource: DataSource,
    private readonly emailService: VerificationEmailService,
    private readonly rateLimiter: RateLimitService,
  ) {}

  async login(input: LoginDto, response: Response): Promise<{ message: string; data: Record<string, unknown> }> {
    let customer: CustomerEntity | null;
    try {
      customer = await this.dataSource.getRepository(CustomerEntity).findOne({ where: { email: input.email } });
    } catch {
      throw this.httpError(503, 'AUTH_SERVICE_UNAVAILABLE', 'Sign-in is temporarily unavailable. Please try again later.');
    }
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      throw this.httpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
    }
    let passwordMatches = false;
    try {
      passwordMatches = await compare(input.password, customer.passwordHash);
    } catch {
      throw this.httpError(503, 'AUTH_SERVICE_UNAVAILABLE', 'Sign-in is temporarily unavailable. Please try again later.');
    }
    if (!passwordMatches) throw this.httpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');

    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    response.cookie(SESSION_COOKIE, this.signSession(customer.id, Math.floor(expiresAt.getTime() / 1000)), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1',
      maxAge: SESSION_DURATION_MS,
    });
    return {
      message: 'Signed in successfully.',
      data: {
        user: this.sessionUser(customer),
        session: { expiresAt: expiresAt.toISOString() },
      },
    };
  }

  async getCurrentSession(request: Request, response: Response): Promise<{ message: string; data: Record<string, unknown> }> {
    const token = this.readSessionCookie(request.headers.cookie);
    const claims = token ? this.verifySession(token) : null;
    if (!claims) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
    }
    let customer: CustomerEntity | null;
    try {
      customer = await this.dataSource.getRepository(CustomerEntity).findOne({ where: { id: claims.sub } });
    } catch {
      throw this.httpError(503, 'AUTH_SERVICE_UNAVAILABLE', 'Sign-in is temporarily unavailable. Please try again later.');
    }
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
    }
    if (customer.sessionsInvalidatedAt && (claims.iatMs === undefined || claims.iatMs <= customer.sessionsInvalidatedAt.getTime())) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
    }
    return {
      message: 'Current session retrieved.',
      data: {
        user: this.sessionUser(customer),
        session: { expiresAt: new Date(claims.exp * 1000).toISOString() },
      },
    };
  }

  async getAuthenticatedCustomer(request: Request, response: Response): Promise<CustomerEntity> {
    const token = this.readSessionCookie(request.headers.cookie);
    const claims = token ? this.verifySession(token) : null;
    if (!claims) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
    let customer: CustomerEntity | null;
    try {
      customer = await this.dataSource.getRepository(CustomerEntity).findOne({ where: { id: claims.sub } });
    } catch {
      throw this.httpError(503, 'PROFILE_UNAVAILABLE', 'Your profile is temporarily unavailable. Please try again later.');
    }
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
    if (customer.sessionsInvalidatedAt && (claims.iatMs === undefined || claims.iatMs <= customer.sessionsInvalidatedAt.getTime())) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
    return customer;
  }

  async resolveOptionalAuthenticatedCustomer(request: Request, response: Response): Promise<CustomerEntity | null> {
    const token = this.readSessionCookie(request.headers.cookie);
    if (!token) return null;
    return this.getAuthenticatedCustomer(request, response);
  }

  async getPasswordChangeAccount(request: Request, response: Response): Promise<CustomerEntity> {
    const claims = this.passwordChangeClaims(request, response);
    let customer: CustomerEntity | null;
    try {
      customer = await this.dataSource.getRepository(CustomerEntity).findOne({ where: { id: claims.sub } });
    } catch {
      throw this.httpError(503, 'PASSWORD_CHANGE_UNAVAILABLE', 'Password change is temporarily unavailable. Please try again later.');
    }
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
    this.assertPasswordChangeSession(customer, claims, response);
    return customer;
  }

  async changePassword(
    input: ChangePasswordDto,
    request: Request,
    response: Response,
  ): Promise<{ message: string; data: Record<string, unknown> }> {
    const claims = this.passwordChangeClaims(request, response);
    const now = new Date();
    try {
      await this.dataSource.transaction(async (manager) => {
        const customer = await manager.createQueryBuilder(CustomerEntity, 'customer')
          .setLock('pessimistic_write')
          .where('customer.id = :customerId', { customerId: claims.sub })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
          this.clearSessionCookie(response);
          throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
        }
        this.assertPasswordChangeSession(customer, claims, response);
        if (input.newPassword === input.currentPassword) {
          throw this.httpError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', {
            errors: { newPassword: ['Choose a different new password.'] },
          });
        }

        let currentPasswordMatches: boolean;
        try {
          currentPasswordMatches = await compare(input.currentPassword, customer.passwordHash);
        } catch {
          throw this.httpError(503, 'PASSWORD_CHANGE_UNAVAILABLE', 'Password change is temporarily unavailable. Please try again later.');
        }
        if (!currentPasswordMatches) {
          throw this.httpError(400, 'CURRENT_PASSWORD_INCORRECT', 'Current password is incorrect.');
        }

        let passwordHash: string;
        try {
          passwordHash = await hash(input.newPassword, 12);
        } catch {
          throw this.httpError(503, 'PASSWORD_CHANGE_UNAVAILABLE', 'Password change is temporarily unavailable. Please try again later.');
        }
        customer.passwordHash = passwordHash;
        customer.sessionsInvalidatedAt = now;
        await manager.save(customer);
        await manager.createQueryBuilder()
          .update(RecoveryLinkEntity)
          .set({ invalidatedAt: now })
          .where('customer_id = :customerId AND consumed_at IS NULL AND invalidated_at IS NULL', { customerId: customer.id })
          .execute();
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.httpError(503, 'PASSWORD_CHANGE_UNAVAILABLE', 'Password change is temporarily unavailable. Please try again later.');
    }

    this.clearSessionCookie(response);
    return {
      message: 'Password changed successfully. Please sign in.',
      data: { requiresSignIn: true },
    };
  }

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

  async requestPasswordRecovery(input: ForgotPasswordDto): Promise<{ message: string; data: Record<string, unknown> }> {
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + 15 * 60_000);
    const recoveryCode = randomBytes(32).toString('base64url');
    let delivery: { email: string } | null;

    try {
      delivery = await this.dataSource.transaction(async (manager) => {
        const customer = await manager.createQueryBuilder(CustomerEntity, 'customer')
          .setLock('pessimistic_write')
          .where('customer.email = :email', { email: input.email })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) return null;

        await manager.createQueryBuilder()
          .update(RecoveryLinkEntity)
          .set({ invalidatedAt: issuedAt })
          .where('customer_id = :customerId AND consumed_at IS NULL AND invalidated_at IS NULL', { customerId: customer.id })
          .execute();
        const recoveryLink = manager.create(RecoveryLinkEntity, {
          id: randomUUID(),
          customerId: customer.id,
          codeHash: this.recoveryCodeDigest(recoveryCode),
          issuedAt,
          expiresAt,
          consumedAt: null,
          invalidatedAt: null,
        });
        await manager.save(recoveryLink);
        return { email: customer.email };
      });
    } catch {
      throw this.httpError(503, 'RECOVERY_SERVICE_UNAVAILABLE', 'Password recovery is temporarily unavailable. Please try again later.');
    }

    if (delivery) {
      try {
        await this.emailService.sendRecoveryLink({ recipient: delivery.email, recoveryCode, expiresAt });
      } catch {
        // Acceptance is intentionally independent of recipient eligibility and SMTP delivery outcome.
      }
    }
    return {
      message: 'If an eligible account exists, you will receive password recovery instructions by email.',
      data: { status: 'REQUEST_ACCEPTED' },
    };
  }

  async resetPassword(input: ResetPasswordDto, response: Response): Promise<{ message: string; data: Record<string, unknown> }> {
    let passwordHash: string;
    try {
      passwordHash = await hash(input.password, 12);
    } catch {
      throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    }
    const codeHash = this.recoveryCodeDigest(input.recoveryCode);
    const now = new Date();
    let outcome: 'success' | 'invalid-link' | 'expired-link';
    try {
      outcome = await this.dataSource.transaction(async (manager): Promise<'success' | 'invalid-link' | 'expired-link'> => {
        const recoveryLink = await manager.createQueryBuilder(RecoveryLinkEntity, 'link')
          .setLock('pessimistic_write')
          .where('link.codeHash = :codeHash', { codeHash })
          .getOne();
        if (!recoveryLink || recoveryLink.consumedAt || recoveryLink.invalidatedAt) return 'invalid-link';

        const customer = await manager.createQueryBuilder(CustomerEntity, 'customer')
          .setLock('pessimistic_write')
          .where('customer.id = :customerId', { customerId: recoveryLink.customerId })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) return 'invalid-link';
        if (recoveryLink.expiresAt.getTime() <= now.getTime()) return 'expired-link';

        customer.passwordHash = passwordHash;
        customer.sessionsInvalidatedAt = now;
        recoveryLink.consumedAt = now;
        await manager.save(customer);
        await manager.save(recoveryLink);
        await manager.createQueryBuilder()
          .update(RecoveryLinkEntity)
          .set({ invalidatedAt: now })
          .where('customer_id = :customerId AND id <> :currentId AND consumed_at IS NULL AND invalidated_at IS NULL', {
            customerId: customer.id,
            currentId: recoveryLink.id,
          })
          .execute();
        return 'success';
      });
    } catch {
      throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    }

    if (outcome === 'invalid-link') {
      throw this.httpError(400, 'INVALID_RECOVERY_LINK', 'This recovery link is invalid or no longer available. Please request a new link.');
    }
    if (outcome === 'expired-link') {
      throw this.httpError(410, 'RECOVERY_LINK_EXPIRED', 'This recovery link has expired. Please request a new link.');
    }
    this.clearSessionCookie(response);
    return { message: 'Password reset successfully. Please sign in.', data: { status: 'PASSWORD_RESET' } };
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

  private sessionUser(customer: CustomerEntity): Record<string, unknown> {
    return {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
      status: customer.status,
      emailVerified: Boolean(customer.emailVerifiedAt),
    };
  }

  private signSession(customerId: string, expiresAtSeconds: number): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    const payload = Buffer.from(JSON.stringify({ sub: customerId, exp: expiresAtSeconds, iatMs: Date.now() })).toString('base64url');
    const signature = createHmac('sha256', secret).update(payload).digest('base64url');
    return payload + '.' + signature;
  }

  private verifySession(token: string): SessionClaims | null {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    const parts = token.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const expected = createHmac('sha256', secret).update(parts[0]).digest();
    let received: Buffer;
    try {
      received = Buffer.from(parts[1], 'base64url');
    } catch {
      return null;
    }
    if (received.length !== expected.length || !timingSafeEqual(expected, received)) return null;
    try {
      const decoded: unknown = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
      if (typeof decoded !== 'object' || decoded === null || !('sub' in decoded) || !('exp' in decoded)) return null;
      const claims = decoded as Record<string, unknown>;
      if (typeof claims.sub !== 'string' || typeof claims.exp !== 'number' || !Number.isInteger(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) return null;
      if ('iatMs' in claims && (typeof claims.iatMs !== 'number' || !Number.isSafeInteger(claims.iatMs) || claims.iatMs < 0)) return null;
      return { sub: claims.sub, exp: claims.exp, ...(typeof claims.iatMs === 'number' ? { iatMs: claims.iatMs } : {}) };
    } catch {
      return null;
    }
  }

  private readSessionCookie(cookieHeader: string | undefined): string | null {
    if (!cookieHeader) return null;
    for (const segment of cookieHeader.split(';')) {
      const separator = segment.indexOf('=');
      if (separator < 0 || segment.slice(0, separator).trim() !== SESSION_COOKIE) continue;
      try {
        return decodeURIComponent(segment.slice(separator + 1).trim());
      } catch {
        return null;
      }
    }
    return null;
  }

  private clearSessionCookie(response: Response): void {
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1',
    });
  }

  private codeDigest(registrationId: string, version: number, code: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    return createHmac('sha256', secret).update(`verification:${registrationId}:${version}:${code}`).digest('hex');
  }

  private recoveryCodeDigest(code: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw this.httpError(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    return createHmac('sha256', secret).update(`password-recovery:${code}`).digest('hex');
  }

  private passwordChangeClaims(request: Request, response: Response): SessionClaims {
    const token = this.readSessionCookie(request.headers.cookie);
    const claims = token ? this.verifySession(token) : null;
    if (!claims) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
    return claims;
  }

  private assertPasswordChangeSession(customer: CustomerEntity, claims: SessionClaims, response: Response): void {
    if (customer.sessionsInvalidatedAt && (claims.iatMs === undefined || claims.iatMs <= customer.sessionsInvalidatedAt.getTime())) {
      this.clearSessionCookie(response);
      throw this.httpError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
    }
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
