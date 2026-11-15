import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Ip, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { JsonContentTypeGuard } from './json-content-type.guard';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

const SESSION_COOKIE = 'clicon_session';
const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

@ApiTags('Authentication')
@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JsonContentTypeGuard)
  @ApiOperation({ summary: 'Create an eight-hour browser session' })
  @ApiResponse({ status: 200, description: 'Browser session established' })
  async login(@Body() dto: LoginDto, @Ip() ip: string, @Res({ passthrough: true }) response: Response) {
    const outcome = await this.authService.login(dto, ip);
    response.cookie(SESSION_COOKIE, outcome.credential, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: SESSION_MAX_AGE_MS,
    });
    return outcome.result;
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(JsonContentTypeGuard)
  @ApiOperation({ summary: 'Accept an email-only password recovery request' })
  @ApiResponse({ status: 202, description: 'Recovery request accepted without disclosing account eligibility' })
  forgotPassword(@Body() dto: ForgotPasswordDto, @Ip() ip: string) {
    return this.authService.forgotPassword(dto, ip);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JsonContentTypeGuard)
  @ApiOperation({ summary: 'Replace a password using the credential from a recovery email link' })
  @ApiResponse({ status: 200, description: 'Password replaced and existing sessions ended' })
  resetPassword(@Body() dto: ResetPasswordDto, @Ip() ip: string) {
    return this.authService.resetPassword(dto, ip);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace the signed-in customer password and end every existing session' })
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['currentPassword', 'newPassword', 'confirmPassword'],
      properties: {
        currentPassword: { type: 'string', maxLength: 72 },
        newPassword: { type: 'string', minLength: 8, maxLength: 72 },
        confirmPassword: { type: 'string', minLength: 8, maxLength: 72 },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Password replaced; a fresh sign-in is required' })
  @ApiResponse({ status: 400, description: 'Validation failed or the current password is incorrect' })
  @ApiResponse({ status: 401, description: 'The browser session is no longer eligible' })
  @ApiResponse({ status: 429, description: 'Password-change submission limit reached' })
  @ApiResponse({ status: 500, description: 'The request could not be completed' })
  @ApiResponse({ status: 503, description: 'Password change is temporarily unavailable' })
  async changePassword(
    @Body() body: unknown,
    @Headers('cookie') cookieHeader: string | undefined,
    @Ip() ip: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.changePassword(body, readCookie(cookieHeader, SESSION_COOKIE), ip);
    response.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: 'lax', secure: false, path: '/' });
    return result;
  }

  @Get('session')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the current browser session without renewing it' })
  session(@Headers('cookie') cookieHeader: string | undefined) {
    return this.authService.currentSession(readCookie(cookieHeader, SESSION_COOKIE));
  }

  @Post('register')
  @ApiOperation({ summary: 'Start registration and deliver a verification code' })
  @ApiResponse({ status: 201, description: 'Verification email accepted by Mailpit' })
  register(@Body() dto: RegisterDto, @Ip() ip: string) {
    return this.authService.register(dto, ip);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create an active customer after code verification' })
  verify(@Body() dto: VerifyEmailDto, @Ip() ip: string) {
    return this.authService.verify(dto, ip);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace and resend the verification code' })
  resend(@Body() dto: ResendVerificationDto, @Ip() ip: string) {
    return this.authService.resend(dto, ip);
  }
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const item of header.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
    const value = item.slice(separator + 1).trim();
    try { return decodeURIComponent(value); } catch { return undefined; }
  }
  return undefined;
}
