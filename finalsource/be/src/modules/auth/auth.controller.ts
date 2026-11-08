import { Body, Controller, HttpCode, HttpStatus, Ip, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';

@ApiTags('Authentication')
@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
