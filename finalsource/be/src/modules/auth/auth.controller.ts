import { Body, Controller, HttpCode, Logger, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { RegistrationIdDto, VerifyEmailDto } from './dto/verification.dto';
import { RegistrationRateGuard } from './registration-rate.guard';

@Controller('v1/auth')
@UseGuards(RegistrationRateGuard)
export class AuthController {
  private readonly logger = new Logger(AuthController.name);
  constructor(private readonly auth: AuthService) {}
  private async record(event: 'register' | 'verify' | 'resend', work: Promise<{ message: string; data: object }>): Promise<{ message: string; data: object }> {
    try { const result = await work; this.logger.log(`auth.${event}.success`); return result; }
    catch (error) { this.logger.warn(`auth.${event}.failure`); throw error; }
  }
  @Post('register') register(@Body() dto: RegisterDto): Promise<{ message: string; data: object }> {
    return this.record('register', this.auth.register(dto));
  }
  @Post('verify-email') @HttpCode(200) verify(@Body() dto: VerifyEmailDto): Promise<{ message: string; data: object }> {
    return this.record('verify', this.auth.verify(dto.registrationId, dto.code));
  }
  @Post('resend-verification') @HttpCode(200) resend(@Body() dto: RegistrationIdDto): Promise<{ message: string; data: object }> {
    return this.record('resend', this.auth.resend(dto.registrationId));
  }
}
