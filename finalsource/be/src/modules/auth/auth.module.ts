import { PasswordChangeController, PasswordChangeGuard, PasswordChangeService } from './password-change.controller';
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
import { RecoveryController, RecoveryMediaTypeGuard, RecoveryRateGuard } from './recovery.controller';
import { RecoveryService } from './recovery.service';
import { RecoveryEmailService } from './recovery-email.service';

@Module({ controllers: [AuthController, LoginController, RecoveryController, PasswordChangeController], providers: [AuthService, RateLimitService, VerificationEmailService, RegistrationCleanupService, RegistrationRateGuard, LoginService, LoginInvalidGuard, RecoveryService, RecoveryEmailService, RecoveryMediaTypeGuard, RecoveryRateGuard, PasswordChangeService, PasswordChangeGuard], exports: [LoginService] })
export class AuthModule {}
