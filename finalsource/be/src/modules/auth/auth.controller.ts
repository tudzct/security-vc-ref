import { Body, Controller, HttpCode, HttpStatus, Logger, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, ResendVerificationDto, VerifyEmailDto } from './auth.dto';

@Controller('v1/auth')
export class AuthController {
  private readonly logger=new Logger('AuthSecurityEvent');
  constructor(private readonly auth: AuthService) {}
  @Post('register') async register(@Body() dto: RegisterDto,@Req() req:Request) {const result=await this.auth.register(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'register',outcome:'success',factor:'password_email_verification'});return result;}
  @Post('verify-email') @HttpCode(HttpStatus.OK) async verify(@Body() dto: VerifyEmailDto,@Req() req:Request) {const result=await this.auth.verify(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'verify_email',outcome:'success',factor:'email_verification_code'});return result;}
  @Post('resend-verification') @HttpCode(HttpStatus.OK) async resend(@Body() dto: ResendVerificationDto,@Req() req:Request) {const result=await this.auth.resend(dto,req.socket.remoteAddress??'unknown');this.logger.log({event:'authentication_operation',operation:'resend_verification',outcome:'success',factor:'email_verification_code'});return result;}
}
