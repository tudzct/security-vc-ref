import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RegisterDto } from './dto/register.dto';
import { VerifyDto } from './dto/verify.dto';
import { ResendDto } from './dto/resend.dto';
import { AuthService } from './auth.service';
import { UseGuards, UseInterceptors } from '@nestjs/common';
import { SecurityAuditInterceptor } from './security-audit.interceptor';
import { RateLimitGuard } from './rate-limit.guard';

@ApiTags('registration')
@Controller('v1/auth')
@UseGuards(RateLimitGuard)
@UseInterceptors(SecurityAuditInterceptor)
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') @ApiOperation({summary:'Start email registration'})
  register(@Body() body:RegisterDto) { return this.auth.register(body); }
  @Post('verify-email') @HttpCode(HttpStatus.OK) @ApiOperation({summary:'Verify email and activate account'})
  verify(@Body() body:VerifyDto) { return this.auth.verify(body); }
  @Post('resend-verification') @HttpCode(HttpStatus.OK) @ApiOperation({summary:'Resend email verification code'})
  resend(@Body() body:ResendDto) { return this.auth.resend(body); }
}
