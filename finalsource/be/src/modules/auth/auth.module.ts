import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RateLimitService } from './rate-limit.service';
import { VerificationEmailService } from './verification-email.service';
import { RegistrationCleanupService } from './registration-cleanup.service';
import { RegistrationRateGuard } from './registration-rate.guard';

@Module({ controllers: [AuthController], providers: [AuthService, RateLimitService, VerificationEmailService, RegistrationCleanupService, RegistrationRateGuard] })
export class AuthModule {}
