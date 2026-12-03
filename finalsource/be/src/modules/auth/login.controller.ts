import { Body, Controller, Get, HttpCode, HttpException, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { LoginService } from './login.service';
import { LoginInvalidGuard } from './login-invalid.guard';
import { loginClientIp } from './login-ip';

@Controller('v1/auth')
export class LoginController {
  constructor(private readonly loginService: LoginService) {}
  private async databaseSafe<T>(operation: Promise<T>): Promise<T> {
    try { return await operation; }
    catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;
      if (error instanceof QueryFailedError || (typeof code === 'string' && ['ECONNREFUSED','ECONNRESET','ETIMEDOUT','PROTOCOL_CONNECTION_LOST','ER_CON_COUNT_ERROR'].includes(code))) throw new HttpException({ code:'AUTH_SERVICE_UNAVAILABLE',message:'Sign-in is temporarily unavailable. Please try again later.' },503);
      throw error;
    }
  }
  @Post('login') @HttpCode(200) @UseGuards(LoginInvalidGuard)
  async login(@Body() dto: LoginDto, @Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<object> {
    if (!request.is('application/json')) throw new HttpException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' },415);
    const result = await this.databaseSafe(this.loginService.login(dto.email,dto.password,await loginClientIp(request)));
    response.cookie('clicon_session',result.token,{ httpOnly:true,sameSite:'lax',secure:request.secure,path:'/',maxAge:28_800_000 });
    response.setHeader('Cache-Control','no-store');
    return { message:'Signed in successfully.',data:result.data };
  }
  @Get('session') @HttpCode(200)
  async session(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<object> {
    const values=(request.headers.cookie ?? '').split(';').map((part)=>part.trim()).filter((part)=>part.startsWith('clicon_session='));
    const token=values.length===1 ? values[0].slice('clicon_session='.length) : undefined;
    response.setHeader('Cache-Control','no-store');
    return { message:'Current session retrieved.',data:await this.databaseSafe(this.loginService.session(token)) };
  }
}
