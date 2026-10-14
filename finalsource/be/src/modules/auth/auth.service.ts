import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { compare, hash } from 'bcrypt';
import { User } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface RegisterResult { token: string; user: LoginResult['user'] }

export interface LoginResult {
  accessToken: string;
  user: { id: number; fullName: string; email: string };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterDto): Promise<RegisterResult> {
    if (input.password !== input['confirm Password']) throw new BadRequestException('Passwords do not match.');
    if (Buffer.byteLength(input.password, 'utf8') > 72) throw new BadRequestException('password must not exceed 72 bytes.');
    if (await this.users.existsBy({ email: input.email })) throw new ConflictException('This email is already registered.');
    const user = this.users.create({ fullName: input.fullName, email: input.email, passwordHash: await hash(input.password, 10) });
    try {
      await this.users.save(user);
    } catch (error: unknown) {
      const driverError: unknown = error instanceof QueryFailedError ? error.driverError : undefined;
      if (typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('This email is already registered.');
      }
      throw error;
    }
    return { token: await this.jwt.signAsync({ sub: user.id }), user: { id: user.id, fullName: user.fullName, email: user.email } };
  }

  async login(input: LoginDto): Promise<LoginResult> {
    const user = await this.users.findOne({ where: { email: input.email } });
    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Incorrect email or password.');
    }
    return {
      accessToken: await this.jwt.signAsync({ sub: user.id }),
      user: { id: user.id, fullName: user.fullName, email: user.email },
    };
  }
}
