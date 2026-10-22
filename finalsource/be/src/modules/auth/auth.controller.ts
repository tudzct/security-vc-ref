import { Body, Controller, HttpCode, HttpStatus, Ip, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';

@ApiTags('auth')
@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
}
