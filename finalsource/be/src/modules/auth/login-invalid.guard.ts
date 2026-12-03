import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Request } from 'express';
import { QueryFailedError } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { loginClientIp } from './login-ip';
import { LoginService } from './login.service';

@Injectable()
export class LoginInvalidGuard implements CanActivate {
  constructor(private readonly loginService: LoginService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request=context.switchToHttp().getRequest<Request>();
    const json=Boolean(request.is('application/json'));
    const body: unknown=request.body;
    const objectBody=typeof body==='object' && body!==null && !Array.isArray(body);
    const errors=objectBody ? await validate(plainToInstance(LoginDto,body),{whitelist:true,forbidNonWhitelisted:true}) : [true];
    if (!json || errors.length>0) {
      try { await this.loginService.countInvalid(await loginClientIp(request)); }
      catch (error) {
        const code=typeof error==='object' && error!==null && 'code' in error ? error.code : undefined;
        if (error instanceof QueryFailedError || (typeof code==='string' && ['ECONNREFUSED','ECONNRESET','ETIMEDOUT','PROTOCOL_CONNECTION_LOST','ER_CON_COUNT_ERROR'].includes(code))) throw new HttpException({code:'AUTH_SERVICE_UNAVAILABLE',message:'Sign-in is temporarily unavailable. Please try again later.'},503);
        throw error;
      }
      if (!json) throw new HttpException({code:'UNSUPPORTED_MEDIA_TYPE',message:'Use application/json for this request.'},415);
    }
    return true;
  }
}
