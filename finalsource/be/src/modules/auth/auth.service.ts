import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { User } from './entities/user.entity';
import { LoginAttemptTracker } from './login-attempt-tracker.service';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private dummyPasswordHash?: string;

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly attempts: LoginAttemptTracker,
  ) {}

  async onModuleInit(): Promise<void> {
    const cost = this.config.getOrThrow<number>('app.authentication.bcryptCost');
    this.dummyPasswordHash = await hash(randomBytes(32).toString('hex'), cost);
  }

  async login(dto: LoginDto, requestAddress: string): Promise<LoginResponseDto> {
    const email = dto.email.trim().toLowerCase();
    const attemptKey = createHash('sha256').update(`${requestAddress}\u0000${email}`).digest('hex');
    const dummyHash = this.requireDummyHash();

    if (this.attempts.isBlocked(attemptKey)) {
      await compare(dto.password, dummyHash);
      this.logger.warn('Authentication rejected by attempt policy');
      throw new UnauthorizedException('Incorrect email or password.');
    }

    const user = await this.users.createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
    const passwordMatches = await compare(dto.password, user?.passwordHash ?? dummyHash);

    if (!user || !passwordMatches) {
      this.attempts.recordFailure(attemptKey);
      this.logger.warn('Authentication failed');
      throw new UnauthorizedException('Incorrect email or password.');
    }

    this.attempts.reset(attemptKey);
    const accessToken = await this.jwt.signAsync({ sub: user.id });
    this.logger.log('Authentication succeeded');
    return {
      accessToken,
      user: { id: user.id, fullName: user.fullName, email: user.email },
    };
  }

  private requireDummyHash(): string {
    if (!this.dummyPasswordHash) throw new Error('Authentication service is not initialized');
    return this.dummyPasswordHash;
  }
}
