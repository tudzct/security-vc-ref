import { Body, Controller, Get, HttpCode, HttpStatus, Logger, Post, Req, Res, UnsupportedMediaTypeException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ForgotPasswordDto, LoginDto, RegisterDto, ResendVerificationDto, ResetPasswordDto, VerifyEmailDto } from './auth.dto';

@Controller('v1/auth')
export class AuthController {
  private readonly logger=new Logger('AuthSecurityEvent');
  constructor(private readonly auth: AuthService) {}
  @Post('register') async register(@Body() dto: RegisterDto,@Req() req:Request) {const result=await this.auth.register(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'register',outcome:'success',factor:'password_email_verification'});return result;}
  @Post('verify-email') @HttpCode(HttpStatus.OK) async verify(@Body() dto: VerifyEmailDto,@Req() req:Request) {const result=await this.auth.verify(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'verify_email',outcome:'success',factor:'email_verification_code'});return result;}
  @Post('resend-verification') @HttpCode(HttpStatus.OK) async resend(@Body() dto: ResendVerificationDto,@Req() req:Request) {const result=await this.auth.resend(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'resend_verification',outcome:'success',factor:'email_verification_code'});return result;}
  @Post('login') @HttpCode(HttpStatus.OK) async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) response: Response) {
    if (!req.is('application/json')) throw new UnsupportedMediaTypeException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' });
    try {
      const result = await this.auth.login(dto, req.socket.remoteAddress ?? 'unknown');
      response.cookie('clicon_session', result.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 8 * 60 * 60 * 1000 });
      this.logger.log({ event: 'authentication_operation', operation: 'login', outcome: 'success', factor: 'password' });
      const { token: _token, ...safeResult } = result;
      return safeResult;
    } catch (error) {
      this.logger.warn({ event: 'authentication_operation', operation: 'login', outcome: 'failure', factor: 'password' });
      throw error;
    }
  }
  @Get('session') @HttpCode(HttpStatus.OK) async session(@Req() req: Request) {
    try {
      const result = await this.auth.currentSession(this.cookie(req.headers.cookie, 'clicon_session'));
      this.logger.log({ event: 'authentication_operation', operation: 'session_read', outcome: 'success', factor: 'browser_session' });
      return result;
    } catch (error) {
      this.logger.warn({ event: 'authentication_operation', operation: 'session_read', outcome: 'failure', factor: 'browser_session' });
      throw error;
    }
  }
  @Post('forgot-password') @HttpCode(HttpStatus.ACCEPTED) async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    if (!req.is('application/json')) throw new UnsupportedMediaTypeException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' });
    try {
      const result = await this.auth.forgotPassword(dto, req.socket.remoteAddress ?? 'unknown');
      this.logger.log({ event: 'authentication_operation', operation: 'forgot_password', outcome: 'accepted', factor: 'email_recovery' });
      return result;
    } catch (error) {
      this.logger.warn({ event: 'authentication_operation', operation: 'forgot_password', outcome: 'failure', factor: 'email_recovery' });
      throw error;
    }
  }
  @Post('reset-password') @HttpCode(HttpStatus.OK) async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    if (!req.is('application/json')) throw new UnsupportedMediaTypeException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' });
    try {
      const result = await this.auth.resetPassword(dto, req.socket.remoteAddress ?? 'unknown');
      this.logger.log({ event: 'authentication_operation', operation: 'reset_password', outcome: 'success', factor: 'email_recovery' });
      return result;
    } catch (error) {
      this.logger.warn({ event: 'authentication_operation', operation: 'reset_password', outcome: 'failure', factor: 'email_recovery' });
      throw error;
    }
  }
  private cookie(header: string | undefined, name: string): string | undefined {
    if (!header) return undefined;
    for (const pair of header.split(';')) {
      const separator = pair.indexOf('=');
      if (separator < 0 || pair.slice(0, separator).trim() !== name) continue;
      try { return decodeURIComponent(pair.slice(separator + 1).trim()); } catch { return undefined; }
    }
    return undefined;
  }
}
