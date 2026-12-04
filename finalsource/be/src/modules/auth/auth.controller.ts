import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRateLimitGuard } from './rate-limit.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';

@Controller('v1/auth')
@UseGuards(AuthRateLimitGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.authService.login(body, response);
  }

  @Get('session')
  @HttpCode(HttpStatus.OK)
  session(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.authService.getCurrentSession(request, response);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() body: RegisterDto): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.authService.register(body);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  verifyEmail(@Body() body: VerifyEmailDto): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.authService.verify(body.registrationId, body.code);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  resendVerification(@Body() body: ResendVerificationDto): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.authService.resend(body.registrationId);
  }
}
