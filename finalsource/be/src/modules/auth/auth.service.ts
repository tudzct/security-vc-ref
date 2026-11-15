import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare as bcryptCompare, hash as bcryptHash } from 'bcrypt';
import { createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthError } from './auth-error';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { parseChangePasswordDto } from './dto/change-password.dto';
import { BrowserSessionEntity } from './entities/browser-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PasswordRecoveryRequestEntity } from './entities/password-recovery-request.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { LimitRequest, RateLimitService } from './rate-limit.service';
import { ChangePasswordResult, LoginOutcome, PasswordResetResult, RecoveryAcceptedResult, RegisterResult, ResendResult, ServiceResult, SessionData, VerifyResult } from './auth.types';
import { VERIFICATION_EMAIL_SERVICE, VerificationEmailService } from './verification-email.service';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const SESSION_LIFETIME_MS = 8 * 60 * MINUTE;
const RECOVERY_LIFETIME_MS = 15 * MINUTE;

@Injectable()
export class AuthService {
  private readonly codeHmacSecret: string;
  private readonly sessionHmacSecret: string;

  constructor(
    private readonly dataSource: DataSource,
    private readonly rateLimits: RateLimitService,
    private readonly config: ConfigService,
    @Inject(VERIFICATION_EMAIL_SERVICE) private readonly emailService: VerificationEmailService,
  ) {
    this.codeHmacSecret = this.config.getOrThrow<string>('app.verificationCodeHmacSecret');
    this.sessionHmacSecret = this.config.getOrThrow<string>('app.sessionHmacSecret');
  }

  async login(dto: LoginDto, clientIp: string): Promise<LoginOutcome> {
    await this.rateLimits.admit([
      { scopeType: 'ip', key: clientIp, endpointGroup: 'sign-in', limit: 5, windowSeconds: 60 },
      { scopeType: 'email', key: dto.email, endpointGroup: 'sign-in', limit: 5, windowSeconds: 60 },
    ], 'Too many sign-in attempts. Please try again later.');

    try {
      const customer = await this.dataSource.getRepository(CustomerEntity).createQueryBuilder('customer')
        .addSelect('customer.passwordHash')
        .where('customer.normalizedEmail = :email', { email: dto.email })
        .getOne();
      const matches = customer ? await bcryptCompare(dto.password, customer.passwordHash) : false;
      if (!customer || !matches || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
        throw this.error('INVALID_CREDENTIALS');
      }

      const credential = randomBytes(32).toString('base64url');
      const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
      const session = this.dataSource.getRepository(BrowserSessionEntity).create({
        id: randomUUID(),
        customerId: customer.id,
        tokenDigest: this.sessionDigest(credential),
        expiresAt,
      });
      await this.dataSource.getRepository(BrowserSessionEntity).save(session);
      return {
        credential,
        result: {
          message: 'Signed in successfully.',
          data: this.sessionData(customer, expiresAt),
        },
      };
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('AUTH_SERVICE_UNAVAILABLE');
    }
  }

  async currentSession(credential: string | undefined): Promise<ServiceResult<SessionData>> {
    if (!credential) throw this.error('UNAUTHENTICATED');
    try {
      const session = await this.dataSource.getRepository(BrowserSessionEntity).createQueryBuilder('session')
        .innerJoinAndSelect('session.customer', 'customer')
        .where('session.tokenDigest = :digest', { digest: this.sessionDigest(credential) })
        .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
        .getOne();
      if (!session || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) {
        throw this.error('UNAUTHENTICATED');
      }
      return {
        message: 'Current session retrieved.',
        data: this.sessionData(session.customer, session.expiresAt),
      };
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('AUTH_SERVICE_UNAVAILABLE');
    }
  }

  async forgotPassword(dto: ForgotPasswordDto, clientIp: string): Promise<ServiceResult<RecoveryAcceptedResult>> {
    await this.rateLimits.admit([
      { scopeType: 'ip', key: clientIp, endpointGroup: 'recovery-send', limit: 10, windowSeconds: 15 * 60 },
      { scopeType: 'email', key: dto.email, endpointGroup: 'recovery-send', limit: 3, windowSeconds: 15 * 60 },
    ], 'Too many recovery attempts. Please try again later.');

    try {
      await this.emailService.assertAvailable();
    } catch {
      throw this.error('RECOVERY_SERVICE_UNAVAILABLE');
    }

    let delivery: { recipient: string; recoveryCode: string; requestId: string; expiresAt: Date } | null = null;
    try {
      delivery = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await manager.getRepository(CustomerEntity).createQueryBuilder('customer')
          .setLock('pessimistic_write')
          .where('customer.normalizedEmail = :email', { email: dto.email })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) return null;

        const repository = manager.getRepository(PasswordRecoveryRequestEntity);
        await repository.delete({ customerId: customer.id });
        const requestId = randomUUID();
        const recoveryCode = randomBytes(32).toString('base64url');
        const issuedAt = new Date();
        const expiresAt = new Date(issuedAt.getTime() + RECOVERY_LIFETIME_MS);
        await repository.save(repository.create({
          id: requestId,
          customerId: customer.id,
          codeDigest: this.recoveryDigest(recoveryCode),
          issuedAt,
          expiresAt,
        }));
        return { recipient: customer.email, recoveryCode, requestId, expiresAt };
      });
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('INTERNAL_ERROR');
    }

    if (delivery) {
      const frontendBaseUrl = this.config.getOrThrow<string[]>('app.corsOrigins')[0];
      try {
        await this.emailService.sendRecovery({ ...delivery, frontendBaseUrl });
      } catch {
        // The request remains accepted. A later request replaces this link if delivery failed.
      }
    }

    return {
      message: 'If an eligible account exists, you will receive password recovery instructions by email.',
      data: { status: 'REQUEST_ACCEPTED' },
    };
  }

  async resetPassword(dto: ResetPasswordDto, clientIp: string): Promise<ServiceResult<PasswordResetResult>> {
    await this.rateLimits.admit([
      { scopeType: 'ip', key: clientIp, endpointGroup: 'recovery-reset', limit: 5, windowSeconds: 60 },
      { scopeType: 'recovery', key: dto.recoveryCode, endpointGroup: 'recovery-reset', limit: 5, windowSeconds: 60 },
    ], 'Too many recovery attempts. Please try again later.');

    const passwordHash = await bcryptHash(dto.password, 12);
    try {
      const outcome = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const request = await manager.getRepository(PasswordRecoveryRequestEntity).createQueryBuilder('request')
          .addSelect('request.codeDigest')
          .innerJoinAndSelect('request.customer', 'customer')
          .setLock('pessimistic_write')
          .where('request.codeDigest = :digest', { digest: this.recoveryDigest(dto.recoveryCode) })
          .getOne();
        if (!request || request.customer.status !== 'ACTIVE' || !request.customer.emailVerifiedAt) {
          return { error: this.error('INVALID_RECOVERY_LINK') } as const;
        }
        if (request.expiresAt.getTime() <= Date.now()) {
          await manager.getRepository(PasswordRecoveryRequestEntity).delete({ id: request.id });
          return { error: this.error('RECOVERY_LINK_EXPIRED') } as const;
        }

        await manager.getRepository(CustomerEntity).update({ id: request.customerId }, { passwordHash });
        await manager.getRepository(PasswordRecoveryRequestEntity).delete({ customerId: request.customerId });
        await manager.getRepository(BrowserSessionEntity).delete({ customerId: request.customerId });
        return { completed: true } as const;
      });
      if ('error' in outcome) throw outcome.error;
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('INTERNAL_ERROR');
    }

    return {
      message: 'Password reset successfully. Please sign in.',
      data: { status: 'PASSWORD_RESET' },
    };
  }

  async changePassword(body: unknown, credential: string | undefined, clientIp: string): Promise<ServiceResult<ChangePasswordResult>> {
    const identity = await this.resolveAuthenticatedIdentity(credential);
    await this.rateLimits.admit([
      { scopeType: 'account', key: identity.customerId, endpointGroup: 'password-change', limit: 5, windowSeconds: 15 * 60 },
      { scopeType: 'ip', key: clientIp, endpointGroup: 'password-change', limit: 30, windowSeconds: 15 * 60 },
    ], 'Too many password-change attempts. Please try again later.', 'PASSWORD_CHANGE_RATE_LIMITED');

    const validation = parseChangePasswordDto(body);
    if (!validation.dto) {
      throw new AuthError(400, { code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: validation.errors });
    }
    const dto = validation.dto;

    try {
      const nextHash = await bcryptHash(dto.newPassword, 12);
      const outcome = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
          .innerJoinAndSelect('session.customer', 'customer')
          .addSelect('customer.passwordHash')
          .setLock('pessimistic_write')
          .where('session.tokenDigest = :digest', { digest: this.sessionDigest(identity.credential) })
          .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
          .getOne();
        if (!session || session.customer.id !== identity.customerId || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) {
          return { error: this.changePasswordUnauthenticated() } as const;
        }
        if (!await bcryptCompare(dto.currentPassword, session.customer.passwordHash)) {
          return { error: this.error('CURRENT_PASSWORD_INCORRECT') } as const;
        }

        await manager.getRepository(CustomerEntity).update({ id: session.customer.id }, { passwordHash: nextHash });
        await manager.getRepository(PasswordRecoveryRequestEntity).delete({ customerId: session.customer.id });
        await manager.getRepository(BrowserSessionEntity).delete({ customerId: session.customer.id });
        return { completed: true } as const;
      });
      if ('error' in outcome) {
        if (outcome.error instanceof Error) throw outcome.error;
        throw this.error('INTERNAL_ERROR');
      }
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('PASSWORD_CHANGE_UNAVAILABLE');
    }

    return { message: 'Password changed successfully. Please sign in.', data: { requiresSignIn: true } };
  }

  private async resolveAuthenticatedIdentity(credential: string | undefined): Promise<{ customerId: string; credential: string }> {
    if (!credential) throw this.changePasswordUnauthenticated();
    try {
      const session = await this.dataSource.getRepository(BrowserSessionEntity).createQueryBuilder('session')
        .innerJoinAndSelect('session.customer', 'customer')
        .where('session.tokenDigest = :digest', { digest: this.sessionDigest(credential) })
        .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
        .getOne();
      if (!session || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) throw this.changePasswordUnauthenticated();
      return { customerId: session.customerId, credential };
    } catch (error: unknown) {
      if (error instanceof AuthError) throw error;
      throw this.error('PASSWORD_CHANGE_UNAVAILABLE');
    }
  }

  private changePasswordUnauthenticated(): AuthError {
    return new AuthError(401, { code: 'UNAUTHENTICATED', message: 'You must sign in to continue.' });
  }

  async register(dto: RegisterDto, clientIp: string): Promise<ServiceResult<RegisterResult>> {
    await this.rateLimits.admit([
      { scopeType: 'ip', key: clientIp, endpointGroup: 'registration-send', limit: 10, windowSeconds: 15 * 60 },
      { scopeType: 'email', key: dto.email, endpointGroup: 'registration-send', limit: 3, windowSeconds: 15 * 60 },
    ]);

    const passwordHash = await bcryptHash(dto.password, 12);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * MINUTE);
    const resendAvailableAt = new Date(now.getTime() + MINUTE);
    const id = randomUUID();
    const code = this.generateCode();
    const codeVersion = 1;

    await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const customer = await manager.getRepository(CustomerEntity).findOne({ where: { normalizedEmail: dto.email }, select: { id: true } });
      if (customer) throw this.error('EMAIL_ALREADY_REGISTERED');
      const existing = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('pending')
        .setLock('pessimistic_write')
        .where('pending.current_email_key = :email', { email: dto.email })
        .getOne();
      if (existing) await this.invalidate(manager, existing, 'SUPERSEDED', now);

      const pending = manager.getRepository(PendingRegistrationEntity).create({
        id,
        normalizedEmail: dto.email,
        currentEmailKey: dto.email,
        fullName: dto.fullName,
        passwordHash,
        termsAcceptedAt: now,
        verificationCodeDigest: this.codeDigest(id, codeVersion, code),
        state: 'PENDING_DELIVERY',
        issuedAt: now,
        expiresAt,
        verificationAttemptCount: 0,
        codeVersion,
        lastSendAttemptAt: now,
        resendAvailableAt,
        invalidatedAt: null,
        invalidationReason: null,
        consumedAt: null,
        cleanupEligibleAt: null,
      });
      await manager.save(pending);
    });

    try {
      await this.emailService.send({ recipient: dto.email, code, registrationId: id, codeVersion, expiresAt });
    } catch {
      await this.finalizeDeliveryFailure(id, codeVersion);
      throw this.error('VERIFICATION_DELIVERY_FAILED');
    }
    await this.finalizeDeliverySuccess(id, codeVersion);

    return {
      message: 'Verification email sent. Please check your inbox.',
      data: { registrationId: id, email: dto.email, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: expiresAt.toISOString(), resendAvailableAt: resendAvailableAt.toISOString() },
    };
  }

  async verify(dto: VerifyEmailDto, clientIp: string): Promise<ServiceResult<VerifyResult>> {
    await this.rateLimits.admit([
      { scopeType: 'ip', key: clientIp, endpointGroup: 'verify', limit: 30, windowSeconds: 60 },
      { scopeType: 'registration', key: dto.registrationId, endpointGroup: 'verify', limit: 5, windowSeconds: 60 },
    ]);

    const outcome = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const pending = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('pending')
        .addSelect(['pending.passwordHash', 'pending.verificationCodeDigest'])
        .setLock('pessimistic_write')
        .where('pending.id = :id', { id: dto.registrationId })
        .getOne();
      this.assertVerifiable(pending);
      if (!pending?.verificationCodeDigest || !pending.passwordHash || !pending.fullName || !pending.normalizedEmail) {
        throw this.error('INTERNAL_ERROR');
      }
      const submitted = this.codeDigest(pending.id, pending.codeVersion, dto.code);
      if (!timingSafeEqual(pending.verificationCodeDigest, submitted)) {
        pending.verificationAttemptCount += 1;
        if (pending.verificationAttemptCount >= 5) {
          await this.invalidate(manager, pending, 'ATTEMPTS_EXHAUSTED', new Date());
          return { error: this.error('VERIFICATION_ATTEMPTS_EXHAUSTED') } as const;
        }
        await manager.save(pending);
        return { error: this.error('INVALID_VERIFICATION_CODE') } as const;
      }

      const verifiedAt = new Date();
      const customer = manager.getRepository(CustomerEntity).create({
        id: randomUUID(),
        fullName: pending.fullName,
        email: pending.normalizedEmail,
        normalizedEmail: pending.normalizedEmail,
        passwordHash: pending.passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: verifiedAt,
      });
      try {
        await manager.save(customer);
      } catch (error: unknown) {
        if (this.isDuplicate(error)) throw this.error('EMAIL_ALREADY_REGISTERED');
        throw error;
      }
      pending.state = 'CONSUMED';
      pending.consumedAt = verifiedAt;
      pending.cleanupEligibleAt = new Date(verifiedAt.getTime() + DAY);
      this.eraseSensitive(pending);
      await manager.save(pending);
      return { customer } as const;
    });

    if ('error' in outcome) {
      if (outcome.error instanceof Error) throw outcome.error;
      throw this.error('INTERNAL_ERROR');
    }
    return {
      message: 'Email verified successfully. Please sign in.',
      data: { user: { id: outcome.customer.id, fullName: outcome.customer.fullName, email: outcome.customer.email, status: 'ACTIVE', emailVerified: true } },
    };
  }

  async resend(dto: ResendVerificationDto, clientIp: string): Promise<ServiceResult<ResendResult>> {
    const snapshot = await this.dataSource.getRepository(PendingRegistrationEntity).findOne({ where: { id: dto.registrationId } });
    const requests: LimitRequest[] = [{ scopeType: 'ip', key: clientIp, endpointGroup: 'registration-send', limit: 10, windowSeconds: 15 * 60 }];
    if (snapshot?.normalizedEmail) requests.push({ scopeType: 'email', key: snapshot.normalizedEmail, endpointGroup: 'registration-send', limit: 3, windowSeconds: 15 * 60 });
    await this.rateLimits.admit(requests);

    const now = new Date();
    const transition = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const pending = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('pending')
        .addSelect('pending.verificationCodeDigest')
        .setLock('pessimistic_write')
        .where('pending.id = :id', { id: dto.registrationId })
        .getOne();
      this.assertVerifiable(pending);
      if (!pending?.normalizedEmail || !pending.verificationCodeDigest) throw this.error('INTERNAL_ERROR');
      if (pending.resendAvailableAt.getTime() > now.getTime()) {
        const retryAfterSeconds = Math.ceil((pending.resendAvailableAt.getTime() - now.getTime()) / 1000);
        throw new AuthError(429, { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Please try again later.', retryAfterSeconds });
      }
      let code = this.generateCode();
      const nextVersion = pending.codeVersion + 1;
      while (timingSafeEqual(this.codeDigest(pending.id, pending.codeVersion, code), pending.verificationCodeDigest)) code = this.generateCode();
      pending.codeVersion = nextVersion;
      pending.verificationCodeDigest = this.codeDigest(pending.id, nextVersion, code);
      pending.state = 'PENDING_DELIVERY';
      pending.lastSendAttemptAt = now;
      pending.resendAvailableAt = new Date(now.getTime() + MINUTE);
      await manager.save(pending);
      return { id: pending.id, email: pending.normalizedEmail, code, codeVersion: nextVersion, expiresAt: pending.expiresAt, resendAvailableAt: pending.resendAvailableAt };
    });

    try {
      await this.emailService.send({ recipient: transition.email, code: transition.code, registrationId: transition.id, codeVersion: transition.codeVersion, expiresAt: transition.expiresAt });
    } catch {
      await this.finalizeDeliveryFailure(transition.id, transition.codeVersion);
      throw this.error('VERIFICATION_DELIVERY_FAILED');
    }
    await this.finalizeDeliverySuccess(transition.id, transition.codeVersion);
    return {
      message: 'Verification code resent. Please check your inbox.',
      data: { registrationId: transition.id, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: transition.expiresAt.toISOString(), resendAvailableAt: transition.resendAvailableAt.toISOString() },
    };
  }

  private async finalizeDeliverySuccess(id: string, codeVersion: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const pending = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('pending').setLock('pessimistic_write').where('pending.id = :id', { id }).getOne();
      if (!pending || pending.codeVersion !== codeVersion || pending.state !== 'PENDING_DELIVERY' || !pending.currentEmailKey) throw this.error('VERIFICATION_DELIVERY_FAILED');
      if (pending.expiresAt.getTime() <= Date.now()) {
        pending.cleanupEligibleAt ??= new Date(pending.expiresAt.getTime() + DAY);
        this.eraseSensitive(pending);
        await manager.save(pending);
        throw this.error('VERIFICATION_EXPIRED');
      }
      pending.state = 'PENDING';
      await manager.save(pending);
    });
  }

  private async finalizeDeliveryFailure(id: string, codeVersion: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const pending = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('pending').setLock('pessimistic_write').where('pending.id = :id', { id }).getOne();
      if (pending && pending.codeVersion === codeVersion && pending.state === 'PENDING_DELIVERY') await this.invalidate(manager, pending, 'DELIVERY_FAILED', new Date());
    });
  }

  private assertVerifiable(pending: PendingRegistrationEntity | null): asserts pending is PendingRegistrationEntity {
    if (!pending) throw this.error('REGISTRATION_NOT_FOUND');
    if (pending.state === 'CONSUMED') throw this.error('ALREADY_VERIFIED');
    if (pending.state === 'INVALIDATED') {
      throw this.error(pending.invalidationReason === 'ATTEMPTS_EXHAUSTED' ? 'VERIFICATION_ATTEMPTS_EXHAUSTED' : 'REGISTRATION_NOT_FOUND');
    }
    if (pending.expiresAt.getTime() <= Date.now()) throw this.error('VERIFICATION_EXPIRED');
    if (pending.state === 'PENDING_DELIVERY') throw this.error('VERIFICATION_NOT_READY');
    if (pending.verificationAttemptCount >= 5) throw this.error('VERIFICATION_ATTEMPTS_EXHAUSTED');
  }

  private async invalidate(manager: EntityManager, pending: PendingRegistrationEntity, reason: string, at: Date): Promise<void> {
    pending.state = 'INVALIDATED';
    pending.invalidatedAt = at;
    pending.invalidationReason = reason;
    pending.cleanupEligibleAt ??= new Date(at.getTime() + DAY);
    this.eraseSensitive(pending);
    await manager.save(pending);
  }

  private eraseSensitive(pending: PendingRegistrationEntity): void {
    pending.normalizedEmail = null;
    pending.currentEmailKey = null;
    pending.fullName = null;
    pending.passwordHash = null;
    pending.termsAcceptedAt = null;
    pending.verificationCodeDigest = null;
  }

  private codeDigest(id: string, version: number, code: string): Buffer {
    return createHmac('sha256', this.codeHmacSecret).update(`${id}:${version}:${code}`).digest();
  }

  private sessionDigest(credential: string): Buffer {
    return createHmac('sha256', this.sessionHmacSecret).update(credential).digest();
  }

  private recoveryDigest(credential: string): Buffer {
    return createHmac('sha256', this.codeHmacSecret).update(`password-recovery:${credential}`).digest();
  }

  private sessionData(customer: CustomerEntity, expiresAt: Date): SessionData {
    return {
      user: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        status: 'ACTIVE',
        emailVerified: true,
      },
      session: { expiresAt: expiresAt.toISOString() },
    };
  }

  private generateCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  private isDuplicate(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && Reflect.get(driverError, 'code') === 'ER_DUP_ENTRY';
  }

  private error(code: string): AuthError {
    const values: Record<string, [number, string]> = {
      EMAIL_ALREADY_REGISTERED: [409, 'This email is already registered. Please sign in.'],
      INVALID_VERIFICATION_CODE: [400, 'The verification code is incorrect.'],
      VERIFICATION_EXPIRED: [410, 'Your verification code has expired. Please register again.'],
      REGISTRATION_NOT_FOUND: [404, 'Registration not found. Please register again.'],
      ALREADY_VERIFIED: [409, 'This email has already been verified. Please sign in.'],
      VERIFICATION_ATTEMPTS_EXHAUSTED: [409, 'Too many incorrect verification attempts. Please register again.'],
      VERIFICATION_NOT_READY: [409, 'Verification email is not ready. Please try again shortly.'],
      VERIFICATION_DELIVERY_FAILED: [503, 'Unable to send the verification email. Please try again.'],
      INTERNAL_ERROR: [500, 'Unable to complete your request. Please try again later.'],
      INVALID_CREDENTIALS: [401, 'Email or password is incorrect.'],
      UNAUTHENTICATED: [401, 'Please sign in to continue.'],
      AUTH_SERVICE_UNAVAILABLE: [503, 'Sign-in is temporarily unavailable. Please try again later.'],
      INVALID_RECOVERY_LINK: [400, 'This recovery link is invalid or no longer available. Please request a new link.'],
      RECOVERY_LINK_EXPIRED: [410, 'This recovery link has expired. Please request a new link.'],
      RECOVERY_SERVICE_UNAVAILABLE: [503, 'Password recovery is temporarily unavailable. Please try again later.'],
      CURRENT_PASSWORD_INCORRECT: [400, 'Current password is incorrect.'],
      PASSWORD_CHANGE_UNAVAILABLE: [503, 'Password change is temporarily unavailable. Please try again later.'],
    };
    const [status, message] = values[code] ?? values.INTERNAL_ERROR;
    return new AuthError(status, { code, message });
  }
}
