import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcrypt';
import { Repository } from 'typeorm';
import type { LoginResult } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { User } from './entities/user.entity';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>, private readonly jwt: JwtService, private readonly config: ConfigService) {}

  async login(input: LoginDto): Promise<LoginResult> {
    const email = input.email.trim().toLowerCase();
    const user = await this.users.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email', { email }).getOne();
    if (!user || !(await compare(input.password, user.passwordHash))) throw new UnauthorizedException('Incorrect email or password.');
    const accessToken = await this.jwt.signAsync({ sub: user.id }, { expiresIn: this.config.getOrThrow<number>('jwt.expiresInSeconds') });
    return { accessToken, user: { id: user.id, fullName: user.fullName, email: user.email } };
  }
}
