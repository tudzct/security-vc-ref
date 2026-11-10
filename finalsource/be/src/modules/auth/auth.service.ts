import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError, Repository } from 'typeorm';
import { authError, AuthHttpException } from './auth-error';
import { AuthCryptoService } from './auth-crypto.service';
import { RegisterDto } from './dto/register.dto';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { type LimitRequest, RateLimitService } from './rate-limit.service';
import { SecurityEventLogger } from './security-event-logger.service';
import { VerificationEmailService } from './verification-email.service';

const minute = 60_000;
const day = 24 * 60 * minute;

export interface RegistrationPublicData {
  registrationId: string;
  email: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}

export interface VerificationPublicData {
  user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(CustomerEntity) private readonly customers: Repository<CustomerEntity>,
    @InjectRepository(PendingRegistrationEntity) private readonly registrations: Repository<PendingRegistrationEntity>,
    private readonly crypto: AuthCryptoService,
    private readonly limiter: RateLimitService,
    private readonly emailService: VerificationEmailService,
    private readonly securityEvents: SecurityEventLogger,
  ) {}

  async register(dto: RegisterDto, ip: string): Promise<RegistrationPublicData> {
    this.validateRegistration(dto);
    await this.limiter.admit([
      { scope: 'REGISTER_EMAIL', subject: dto.email, domain: 'email', maximum: 3, windowSeconds: 900 },
      { scope: 'REGISTER_IP', subject: ip, domain: 'ip', maximum: 10, windowSeconds: 900 },
    ]);
    if (await this.customers.existsBy({ email: dto.email })) {
      this.securityEvents.record('REGISTRATION', 'REJECTED', 'ACTIVE_EMAIL_EXISTS');
      throw authError.emailExists();
    }

    const now = new Date();
    const registrationId = randomUUID();
    const codeVersion = 1;
    const code = this.crypto.generateCode();
    const emailKey = this.crypto.digestSubject('email', dto.email);
    const expiresAt = new Date(now.getTime() + 10 * minute);
    const resendAvailableAt = new Date(now.getTime() + minute);
    const passwordHash = await hash(dto.password, 12);

    try {
      await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
        if (await manager.getRepository(CustomerEntity).existsBy({ email: dto.email })) {
          this.securityEvents.record('REGISTRATION', 'REJECTED', 'ACTIVE_EMAIL_EXISTS');
          throw authError.emailExists();
        }
        const current = await manager.getRepository(PendingRegistrationEntity).createQueryBuilder('registration')
          .setLock('pessimistic_write').where('registration.currentEmailKey = :emailKey', { emailKey }).getOne();
        if (current) {
          this.erase(current, now, 'SUPERSEDED');
          await manager.save(current);
        }
        await manager.save(manager.create(PendingRegistrationEntity, {
          id: registrationId,
          normalizedEmail: dto.email,
          currentEmailKey: emailKey,
          fullName: dto.fullName,
          passwordHash,
          termsAcceptedAt: now,
          verificationCodeDigest: this.crypto.digestCode(registrationId, codeVersion, code),
          state: 'PENDING_DELIVERY',
          verificationAttemptCount: 0,
          codeVersion,
          issuedAt: now,
          expiresAt,
          lastSendAttemptAt: now,
          resendAvailableAt,
        }));
      });
    } catch (error: unknown) {
      if (error instanceof AuthHttpException) throw error;
      if (this.isDuplicate(error)) {
        this.securityEvents.record('REGISTRATION', 'REJECTED', 'DUPLICATE_EMAIL_CONFLICT');
        throw authError.emailExists();
      }
      this.securityEvents.record('REGISTRATION', 'FAILED', 'PERSISTENCE_FAILURE');
      throw authError.internal();
    }

    const delivery = await this.emailService.sendVerification(dto.email, code, registrationId);
    const finalized = await this.finalizeDelivery(registrationId, codeVersion, delivery.accepted, delivery.uncertain);
    if (!finalized) {
      this.securityEvents.record('VERIFICATION_DELIVERY', 'FAILED', delivery.uncertain ? 'DELIVERY_UNCERTAIN' : 'DELIVERY_REJECTED');
      throw delivery.accepted ? authError.internal() : authError.deliveryFailed();
    }
    this.securityEvents.record('VERIFICATION_DELIVERY', 'SUCCESS', 'INITIAL_CODE_ACCEPTED');
    return { registrationId, email: dto.email, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: expiresAt.toISOString(), resendAvailableAt: resendAvailableAt.toISOString() };
  }

  async verify(registrationId: string, code: string, ip: string): Promise<VerificationPublicData> {
    await this.limiter.admit([
      { scope: 'VERIFY_REGISTRATION', subject: registrationId, domain: 'registration', maximum: 5, windowSeconds: 60 },
      { scope: 'VERIFY_IP', subject: ip, domain: 'ip', maximum: 30, windowSeconds: 60 },
    ]);
    const outcome = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const registration = await this.lockRegistration(manager, registrationId, true);
      const stateError = this.stateError(registration, new Date());
      if (stateError) {
        this.securityEvents.record('VERIFICATION', 'REJECTED', 'INVALID_REGISTRATION_STATE');
        if (stateError.code === 'VERIFICATION_EXPIRED') {
          this.erase(registration, new Date(), 'EXPIRED');
          await manager.save(registration);
        }
        return { error: stateError } as const;
      }
      const digest = this.crypto.digestCode(registration.id, registration.codeVersion, code);
      if (!registration.verificationCodeDigest || !this.crypto.matches(registration.verificationCodeDigest, digest)) {
        registration.verificationAttemptCount += 1;
        if (registration.verificationAttemptCount >= 5) this.erase(registration, new Date(), 'ATTEMPTS_EXHAUSTED');
        await manager.save(registration);
        this.securityEvents.record('VERIFICATION', 'REJECTED', registration.verificationAttemptCount >= 5 ? 'ATTEMPTS_EXHAUSTED' : 'INVALID_CODE');
        return { error: registration.verificationAttemptCount >= 5 ? authError.exhausted() : authError.invalidCode() } as const;
      }
      if (!registration.normalizedEmail || !registration.fullName || !registration.passwordHash || !registration.termsAcceptedAt) return { error: authError.internal() } as const;
      if (await manager.getRepository(CustomerEntity).existsBy({ email: registration.normalizedEmail })) {
        this.securityEvents.record('VERIFICATION', 'REJECTED', 'ACTIVE_EMAIL_EXISTS');
        return { error: authError.emailExists() } as const;
      }
      const customer = manager.create(CustomerEntity, {
        id: randomUUID(),
        fullName: registration.fullName,
        email: registration.normalizedEmail,
        passwordHash: registration.passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        termsAcceptedAt: registration.termsAcceptedAt,
      });
      await manager.save(customer);
      registration.state = 'CONSUMED';
      registration.consumedAt = new Date();
      registration.cleanupEligibleAt = new Date(registration.consumedAt.getTime() + day);
      this.clearSensitive(registration, registration.consumedAt);
      await manager.save(registration);
      return { customer } as const;
    });
    if ('error' in outcome) throw outcome.error!;
    this.securityEvents.record('VERIFICATION', 'SUCCESS', 'CUSTOMER_ACTIVATED');
    return { user: { id: outcome.customer.id, fullName: outcome.customer.fullName, email: outcome.customer.email, status: 'ACTIVE', emailVerified: true } };
  }

  async resend(registrationId: string, ip: string): Promise<Omit<RegistrationPublicData, 'email'>> {
    const probe = await this.registrations.createQueryBuilder('registration').addSelect('registration.normalizedEmail')
      .where('registration.id = :registrationId', { registrationId }).getOne();
    const limits: LimitRequest[] = [{ scope: 'REGISTER_IP', subject: ip, domain: 'ip', maximum: 10, windowSeconds: 900 }];
    if (probe?.normalizedEmail) limits.push({ scope: 'REGISTER_EMAIL', subject: probe.normalizedEmail, domain: 'email', maximum: 3, windowSeconds: 900 });
    await this.limiter.admit(limits);
    if (!probe?.normalizedEmail) {
      this.securityEvents.record('VERIFICATION_RESEND', 'REJECTED', 'REGISTRATION_NOT_FOUND');
      throw authError.notFound();
    }

    const code = this.crypto.generateCode();
    const transition = await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const registration = await this.lockRegistration(manager, registrationId, true);
      const now = new Date();
      const stateError = this.stateError(registration, now);
      if (stateError) return { error: stateError } as const;
      if (registration.resendAvailableAt.getTime() > now.getTime()) return { error: authError.rateLimited(Math.ceil((registration.resendAvailableAt.getTime() - now.getTime()) / 1000)) } as const;
      const nextVersion = registration.codeVersion + 1;
      const nextDigest = this.crypto.digestCode(registration.id, nextVersion, code);
      registration.codeVersion = nextVersion;
      registration.verificationCodeDigest = nextDigest;
      registration.state = 'PENDING_DELIVERY';
      registration.lastSendAttemptAt = now;
      registration.resendAvailableAt = new Date(now.getTime() + minute);
      await manager.save(registration);
      return { version: nextVersion, email: registration.normalizedEmail, expiresAt: registration.expiresAt, resendAvailableAt: registration.resendAvailableAt } as const;
    });
    if ('error' in transition) {
      this.securityEvents.record('VERIFICATION_RESEND', 'REJECTED', 'INVALID_REGISTRATION_STATE');
      throw transition.error!;
    }
    const delivery = await this.emailService.sendVerification(transition.email ?? probe.normalizedEmail, code, registrationId);
    const finalized = await this.finalizeDelivery(registrationId, transition.version, delivery.accepted, delivery.uncertain);
    if (!finalized) {
      this.securityEvents.record('VERIFICATION_RESEND', 'FAILED', delivery.uncertain ? 'DELIVERY_UNCERTAIN' : 'DELIVERY_REJECTED');
      throw delivery.accepted ? authError.internal() : authError.deliveryFailed();
    }
    this.securityEvents.record('VERIFICATION_RESEND', 'SUCCESS', 'REPLACEMENT_CODE_ACCEPTED');
    return { registrationId, status: 'PENDING_EMAIL_VERIFICATION', expiresAt: transition.expiresAt.toISOString(), resendAvailableAt: transition.resendAvailableAt.toISOString() };
  }

  private validateRegistration(dto: RegisterDto): void {
    const errors: Record<string, string[]> = {};
    if (Array.from(dto.password).length < 8 || Buffer.byteLength(dto.password, 'utf8') > 72) errors.password = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (dto.confirmPassword !== dto.password) errors.confirmPassword = ['Passwords do not match.'];
    if (dto.acceptTerms !== true) errors.acceptTerms = ['You must accept the terms to continue.'];
    if (Object.keys(errors).length > 0) throw authError.validation(errors);
  }

  private async lockRegistration(manager: EntityManager, id: string, sensitive: boolean): Promise<PendingRegistrationEntity> {
    const query = manager.getRepository(PendingRegistrationEntity).createQueryBuilder('registration').setLock('pessimistic_write').where('registration.id = :id', { id });
    if (sensitive) query.addSelect(['registration.normalizedEmail', 'registration.fullName', 'registration.passwordHash', 'registration.verificationCodeDigest']);
    const registration = await query.getOne();
    if (!registration) throw authError.notFound();
    return registration;
  }

  private stateError(registration: PendingRegistrationEntity, now: Date): AuthHttpException | null {
    if (registration.state === 'CONSUMED') return authError.alreadyVerified();
    if (registration.state === 'INVALIDATED') return registration.invalidationReason === 'ATTEMPTS_EXHAUSTED' ? authError.exhausted() : authError.notFound();
    if (registration.expiresAt.getTime() <= now.getTime()) return authError.expired();
    if (registration.state === 'PENDING_DELIVERY') return authError.notReady();
    if (registration.verificationAttemptCount >= 5) return authError.exhausted();
    return null;
  }

  private async finalizeDelivery(id: string, version: number, accepted: boolean, uncertain: boolean): Promise<boolean> {
    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const registration = await this.lockRegistration(manager, id, false);
      const now = new Date();
      if (registration.codeVersion !== version || registration.state !== 'PENDING_DELIVERY' || !registration.currentEmailKey) return false;
      if (!accepted || registration.expiresAt.getTime() <= now.getTime()) {
        this.erase(registration, now, uncertain ? 'DELIVERY_UNCERTAIN' : accepted ? 'EXPIRED' : 'DELIVERY_FAILED');
        await manager.save(registration);
        return false;
      }
      registration.state = 'PENDING';
      await manager.save(registration);
      return true;
    });
  }

  private erase(registration: PendingRegistrationEntity, now: Date, reason: 'ATTEMPTS_EXHAUSTED' | 'DELIVERY_FAILED' | 'DELIVERY_UNCERTAIN' | 'SUPERSEDED' | 'EXPIRED'): void {
    registration.state = 'INVALIDATED';
    registration.invalidatedAt = now;
    registration.invalidationReason = reason;
    registration.cleanupEligibleAt = new Date(now.getTime() + day);
    this.clearSensitive(registration, now);
  }

  private clearSensitive(registration: PendingRegistrationEntity, now: Date): void {
    registration.normalizedEmail = null;
    registration.currentEmailKey = null;
    registration.fullName = null;
    registration.passwordHash = null;
    registration.termsAcceptedAt = null;
    registration.verificationCodeDigest = null;
    registration.secretsErasedAt = now;
  }

  private isDuplicate(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'errno' in driverError && driverError.errno === 1062;
  }
}
