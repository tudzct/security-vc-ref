import { Body, Controller, Get, HttpCode, HttpStatus, Ip, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { JsonContentTypeGuard } from './json-content-type.guard';
import { SessionAuthService } from './session-auth.service';
import { PasswordRecoveryService } from './password-recovery.service';
import { authError } from './auth-error';
import { ChangePasswordAdmissionGuard, type ChangePasswordRequest } from './change-password-admission.guard';
import { ChangePasswordService } from './change-password.service';
import { ChangePasswordDto } from './dto/change-password.dto';

const sessionCookieName = 'clicon_session';
const sessionCookiePath = '/api/v1';

@ApiTags('auth')
@Controller('v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionAuthService: SessionAuthService,
    private readonly passwordRecoveryService: PasswordRecoveryService,
    private readonly changePasswordService: ChangePasswordService,
    private readonly config: ConfigService,
  ) {}

  @Post('change-password')
  @UseGuards(JsonContentTypeGuard, ChangePasswordAdmissionGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace the signed-in customer password and end all sessions' })
  @ApiResponse({ status: 200 })
  async changePassword(@Body() dto: ChangePasswordDto, @Query() query: Record<string, unknown>, @Req() request: ChangePasswordRequest, @Res({ passthrough: true }) response: Response) {
    const context = request.changePasswordContext;
    if (!context) throw authError.passwordChangeUnauthenticated();
    if (Object.keys(query).length > 0) throw authError.validation({ query: ['Query parameters are not allowed.'] });
    const data = await this.changePasswordService.change(context.customerId, context.sessionToken, dto);
    response.clearCookie(sessionCookieName, {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.config.getOrThrow<string>('app.nodeEnv') === 'production',
      path: sessionCookiePath,
    });
    return { message: 'Password changed successfully. Please sign in.', data };
  }

  @Post('forgot-password')
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Accept an email-only password recovery request' })
  @ApiResponse({ status: 202 })
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Ip() ip: string) {
    return {
      message: 'If an eligible account exists, you will receive password recovery instructions by email.',
      data: await this.passwordRecoveryService.request(dto.email, ip),
    };
  }

  @Post('reset-password')
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace a password using a single-use recovery credential' })
  @ApiResponse({ status: 200 })
  async resetPassword(@Body() dto: ResetPasswordDto, @Ip() ip: string, @Res({ passthrough: true }) response: Response) {
    const data = await this.passwordRecoveryService.reset(dto, ip);
    response.clearCookie(sessionCookieName, {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.config.getOrThrow<string>('app.nodeEnv') === 'production',
      path: sessionCookiePath,
    });
    return {
      message: 'Password reset successfully. Please sign in.',
      data,
    };
  }

  @Post('login')
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create an eight-hour browser session' })
  @ApiResponse({ status: 200 })
  async login(@Body() dto: LoginDto, @Ip() ip: string, @Res({ passthrough: true }) response: Response) {
    const result = await this.sessionAuthService.login(dto, ip);
    response.cookie(sessionCookieName, result.token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.config.getOrThrow<string>('app.nodeEnv') === 'production',
      path: sessionCookiePath,
    });
    return { message: 'Signed in successfully.', data: result.data };
  }

  @Get('session')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve the current browser session' })
  @ApiResponse({ status: 200 })
  async session(@Req() request: Request) {
    return { message: 'Current session retrieved.', data: await this.sessionAuthService.getSession(this.readSessionCookie(request.headers.cookie)) };
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a pending customer and deliver a verification code' })
  @ApiResponse({ status: 201 })
  async register(@Body() dto: RegisterDto, @Ip() ip: string) {
    return { message: 'Verification email sent. Please check your inbox.', data: await this.authService.register(dto, ip) };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify a pending registration and create the active customer' })
  async verifyEmail(@Body() dto: VerifyEmailDto, @Ip() ip: string) {
    return { message: 'Email verified successfully. Please sign in.', data: await this.authService.verify(dto.registrationId, dto.code, ip) };
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace and redeliver a pending verification code' })
  async resendVerification(@Body() dto: ResendVerificationDto, @Ip() ip: string) {
    return { message: 'Verification code resent. Please check your inbox.', data: await this.authService.resend(dto.registrationId, ip) };
  }

  private readSessionCookie(header: string | undefined): string | null {
    if (!header) return null;
    const values = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith(`${sessionCookieName}=`));
    if (values.length !== 1) return null;
    const value = values[0].slice(sessionCookieName.length + 1);
    try {
      return decodeURIComponent(value);
    } catch {
      return null;
    }
  }
}
