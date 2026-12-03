import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RateLimitService } from './rate-limit.service';
import { VerificationEmailService } from './verification-email.service';
import { RegistrationCleanupService } from './registration-cleanup.service';
import { RegistrationRateGuard } from './registration-rate.guard';
import { LoginController } from './login.controller';
import { LoginService } from './login.service';
import { LoginInvalidGuard } from './login-invalid.guard';

@Module({ controllers: [AuthController, LoginController], providers: [AuthService, RateLimitService, VerificationEmailService, RegistrationCleanupService, RegistrationRateGuard, LoginService, LoginInvalidGuard] })
export class AuthModule {}
