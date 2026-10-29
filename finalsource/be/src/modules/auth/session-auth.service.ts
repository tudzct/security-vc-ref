import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { randomBytes, randomUUID } from 'node:crypto';
import { QueryFailedError, Repository } from 'typeorm';
import { authError, AuthHttpException } from './auth-error';
import { AuthCryptoService } from './auth-crypto.service';
import { LoginDto } from './dto/login.dto';
import { AuthSessionEntity } from './entities/auth-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { RateLimitService } from './rate-limit.service';
import { SecurityEventLogger } from './security-event-logger.service';

export interface SessionPublicData {
  user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true };
  session: { expiresAt: string };
}

export interface LoginResult {
  readonly token: string;
  readonly data: SessionPublicData;
}

@Injectable()
export class SessionAuthService implements OnModuleInit {
  private dummyPasswordHash = '';

  constructor(
    @InjectRepository(CustomerEntity) private readonly customers: Repository<CustomerEntity>,
    @InjectRepository(AuthSessionEntity) private readonly sessions: Repository<AuthSessionEntity>,
    private readonly crypto: AuthCryptoService,
    private readonly limiter: RateLimitService,
    private readonly securityEvents: SecurityEventLogger,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.dummyPasswordHash = await hash(randomBytes(32), this.config.getOrThrow<number>('app.bcryptWorkFactor'));
  }

  async login(dto: LoginDto, ip: string): Promise<LoginResult> {
    try {
      await this.limiter.admit([
        {
          scope: 'LOGIN_EMAIL',
          subject: dto.email,
          domain: 'email',
          maximum: this.config.getOrThrow<number>('app.loginEmailMaxAttempts'),
          windowSeconds: this.config.getOrThrow<number>('app.loginRateLimitWindowSeconds'),
        },
        {
          scope: 'LOGIN_IP',
          subject: ip,
          domain: 'ip',
          maximum: this.config.getOrThrow<number>('app.loginIpMaxAttempts'),
          windowSeconds: this.config.getOrThrow<number>('app.loginRateLimitWindowSeconds'),
        },
      ]);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException) throw error;
      this.securityEvents.record('LOGIN', 'FAILED', 'RATE_LIMIT_STORAGE_UNAVAILABLE');
      throw authError.authServiceUnavailable();
    }

    let customer: CustomerEntity | null;
    try {
      customer = await this.customers.createQueryBuilder('customer')
        .addSelect('customer.passwordHash')
        .where('customer.email = :email', { email: dto.email })
        .getOne();
    } catch {
      this.securityEvents.record('LOGIN', 'FAILED', 'CUSTOMER_LOOKUP_UNAVAILABLE');
      throw authError.authServiceUnavailable();
    }

    const candidateHash = customer?.passwordHash || this.dummyPasswordHash;
    const passwordMatches = candidateHash.length > 0 && await compare(dto.password, candidateHash);
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt || !passwordMatches) {
      this.securityEvents.record('LOGIN', 'REJECTED', 'INVALID_CREDENTIALS');
      throw authError.invalidCredentials();
    }

    const expiresAt = new Date(Date.now() + this.config.getOrThrow<number>('app.sessionLifetimeSeconds') * 1000);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const token = randomBytes(32).toString('base64url');
      try {
        await this.sessions.save(this.sessions.create({
          id: randomUUID(),
          customerId: customer.id,
          tokenDigest: this.crypto.digestSubject('session', token),
          expiresAt,
        }));
        this.securityEvents.record('LOGIN', 'SUCCESS', 'SESSION_CREATED');
        return { token, data: this.toPublicData(customer, expiresAt) };
      } catch (error: unknown) {
        if (this.isDuplicate(error) && attempt < 2) continue;
        this.securityEvents.record('LOGIN', 'FAILED', 'SESSION_STORAGE_UNAVAILABLE');
        throw authError.authServiceUnavailable();
      }
    }
    throw authError.authServiceUnavailable();
  }

  async getSession(token: string | null): Promise<SessionPublicData> {
    const session = await this.resolveActiveSession(token);
    this.securityEvents.record('SESSION', 'SUCCESS', 'SESSION_RESOLVED');
    return this.toPublicData(session.customer, session.expiresAt);
  }

  async resolveCustomerId(token: string | null): Promise<string> {
    const session = await this.resolveActiveSession(token);
    this.securityEvents.record('SESSION', 'SUCCESS', 'ACCOUNT_REQUEST_AUTHORIZED');
    return session.customer.id;
  }

  async resolveOptionalCustomerId(token: string | null): Promise<string | null> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    try {
      return await this.resolveCustomerId(token);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 401) return null;
      throw error;
    }
  }

  private async resolveActiveSession(token: string | null): Promise<AuthSessionEntity> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      this.securityEvents.record('SESSION', 'REJECTED', 'MISSING_OR_INVALID_COOKIE');
      throw authError.unauthenticated();
    }
    let session: AuthSessionEntity | null;
    try {
      session = await this.sessions.createQueryBuilder('session')
        .innerJoinAndSelect('session.customer', 'customer')
        .where('session.tokenDigest = :tokenDigest', { tokenDigest: this.crypto.digestSubject('session', token) })
        .getOne();
      if (session && session.expiresAt.getTime() <= Date.now()) {
        await this.sessions.delete({ id: session.id });
        session = null;
      }
    } catch {
      this.securityEvents.record('SESSION', 'FAILED', 'SESSION_STORAGE_UNAVAILABLE');
      throw authError.authServiceUnavailable();
    }
    if (!session || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) {
      this.securityEvents.record('SESSION', 'REJECTED', 'SESSION_NOT_ACTIVE');
      throw authError.unauthenticated();
    }
    return session;
  }

  private toPublicData(customer: CustomerEntity, expiresAt: Date): SessionPublicData {
    return {
      user: { id: customer.id, fullName: customer.fullName, email: customer.email, status: 'ACTIVE', emailVerified: true },
      session: { expiresAt: expiresAt.toISOString() },
    };
  }

  private isDuplicate(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === 'ER_DUP_ENTRY';
  }
}
