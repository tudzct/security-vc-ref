import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserEntity } from './entities/user.entity';
import type { LoginResponse, RegisterResponse } from './auth.types';

const invalidCredentialsMessage = 'Incorrect email or password.';
const dummyPasswordHash = '$2b$12$l9qQ/VdzTMbfpd6Z6LzrZ.wPtiPdomR8Qp/5AbNR9tmT7LdJ9iPAO';
const duplicateEmailMessage = 'This email is already registered.';
const passwordMismatchMessage = 'Passwords do not match.';
const bcryptCost = 12;

function isDuplicateEntry(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const driverError: unknown = error.driverError;
  if (typeof driverError !== 'object' || driverError === null) return false;
  return 'code' in driverError && driverError.code === 'ER_DUP_ENTRY';
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private readonly usersRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: dto.email })
      .getOne();
    const passwordMatches = await bcrypt.compare(dto.password, user?.passwordHash ?? dummyPasswordHash);
    if (!user || !passwordMatches) throw new UnauthorizedException(invalidCredentialsMessage);
    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    return { accessToken, user: { id: user.id, fullName: user.fullName, email: user.email } };
  }

  async register(dto: RegisterDto): Promise<RegisterResponse> {
    if (dto.password !== dto['confirm Password']) throw new BadRequestException(passwordMismatchMessage);

    const existingUser = await this.usersRepository.findOne({ where: { email: dto.email }, select: { id: true } });
    if (existingUser) throw new ConflictException(duplicateEmailMessage);

    const passwordHash = await bcrypt.hash(dto.password, bcryptCost);
    const user = this.usersRepository.create({ fullName: dto.fullName, email: dto.email, passwordHash });
    try {
      await this.usersRepository.save(user);
    } catch (error: unknown) {
      if (isDuplicateEntry(error)) throw new ConflictException(duplicateEmailMessage);
      throw error;
    }

    const token = await this.jwtService.signAsync({ sub: user.id });
    return { token, user: { id: user.id, fullName: user.fullName, email: user.email } };
  }
}
