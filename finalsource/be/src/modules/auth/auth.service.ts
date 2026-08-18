import { createHash } from 'node:crypto';
import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User } from './user.entity';

const DUMMY_BCRYPT_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEe.29xVZuXRe6wG30Pc6sYJfP6V5YhZ5W2';
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ACCOUNT_FAILURES = 5;
const MAX_ORIGIN_FAILURES = 20;
const MAX_REGISTRATIONS_PER_ORIGIN = 10;
const BCRYPT_COST = 12;

interface AttemptBucket {
  count: number;
  expiresAt: number;
}

export interface LoginResult {
  accessToken: string;
  user: { id: number; fullName: string; email: string };
}

export interface RegistrationResult {
  token: string;
  user: { id: number; fullName: string; email: string };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly failedAttempts = new Map<string, AttemptBucket>();
  private readonly registrationAttempts = new Map<string, AttemptBucket>();

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto, clientAddress: string): Promise<LoginResult> {
    const email = dto.email.trim().toLowerCase();
    const accountKey = `account:${this.fingerprint(email)}`;
    const originKey = `origin:${this.fingerprint(clientAddress)}`;
    this.assertAllowed(accountKey, MAX_ACCOUNT_FAILURES);
    this.assertAllowed(originKey, MAX_ORIGIN_FAILURES);

    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
    const passwordMatches = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_BCRYPT_HASH);

    if (!user || !passwordMatches) {
      this.recordFailure(accountKey);
      this.recordFailure(originKey);
      this.logger.warn(`authentication_failed account=${this.fingerprint(email)} origin=${this.fingerprint(clientAddress)}`);
      throw new UnauthorizedException('Incorrect email or password.');
    }

    this.failedAttempts.delete(accountKey);
    const accessToken = await this.jwt.signAsync({}, { subject: String(user.id) });
    this.logger.log(`authentication_succeeded account=${this.fingerprint(email)} origin=${this.fingerprint(clientAddress)}`);
    return { accessToken, user: { id: Number(user.id), fullName: user.fullName, email: user.email } };
  }

  async register(dto: RegisterDto, clientAddress: string): Promise<RegistrationResult> {
    const email = dto.email.trim().toLowerCase();
    const originKey = `registration:${this.fingerprint(clientAddress)}`;
    const registrationBucket = this.currentBucket(originKey, this.registrationAttempts);
    if (registrationBucket.count >= MAX_REGISTRATIONS_PER_ORIGIN) {
      throw new HttpException('Too many registration attempts. Please try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }
    registrationBucket.count += 1;
    this.registrationAttempts.set(originKey, registrationBucket);

    if (dto.password !== dto.confirmPassword) throw new BadRequestException('Passwords do not match.');
    if (await this.users.exists({ where: { email } })) throw new ConflictException('This email is already registered.');

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_COST);
    const user = this.users.create({ fullName: dto.fullName.trim(), email, passwordHash });
    let saved: User;
    try {
      saved = await this.users.save(user);
    } catch (error: unknown) {
      if (await this.users.exists({ where: { email } })) throw new ConflictException('This email is already registered.');
      throw error;
    }

    const token = await this.jwt.signAsync({}, { subject: String(saved.id) });
    this.logger.log(`registration_succeeded account=${this.fingerprint(email)} origin=${this.fingerprint(clientAddress)}`);
    return { token, user: { id: Number(saved.id), fullName: saved.fullName, email: saved.email } };
  }

  private assertAllowed(key: string, maximum: number): void {
    const bucket = this.currentBucket(key, this.failedAttempts);
    if (bucket.count >= maximum) {
      throw new HttpException('Too many login attempts. Please try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  private recordFailure(key: string): void {
    const bucket = this.currentBucket(key, this.failedAttempts);
    bucket.count += 1;
    this.failedAttempts.set(key, bucket);
  }

  private currentBucket(key: string, store: Map<string, AttemptBucket>): AttemptBucket {
    const now = Date.now();
    const bucket = store.get(key);
    if (!bucket || bucket.expiresAt <= now) return { count: 0, expiresAt: now + WINDOW_MS };
    return bucket;
  }

  private fingerprint(value: string): string {
    return createHash('sha256').update(value).digest('hex').slice(0, 16);
  }
}
