import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthCryptoService } from './auth-crypto.service';
import { AuthService } from './auth.service';
import { AuthRateLimitEventEntity } from './entities/auth-rate-limit-event.entity';
import { AuthRateLimitSubjectEntity } from './entities/auth-rate-limit-subject.entity';
import { AuthSessionEntity } from './entities/auth-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { PasswordRecoveryRequestEntity } from './entities/password-recovery-request.entity';
import { RateLimitService } from './rate-limit.service';
import { RegistrationCleanupService } from './registration-cleanup.service';
import { SecurityEventLogger } from './security-event-logger.service';
import { VerificationEmailService } from './verification-email.service';
import { JsonContentTypeGuard } from './json-content-type.guard';
import { SessionAuthService } from './session-auth.service';
import { PasswordRecoveryService } from './password-recovery.service';
import { PasswordRecoveryCleanupService } from './password-recovery-cleanup.service';
import { ChangePasswordAdmissionGuard } from './change-password-admission.guard';
import { ChangePasswordService } from './change-password.service';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, PendingRegistrationEntity, AuthRateLimitSubjectEntity, AuthRateLimitEventEntity, AuthSessionEntity, PasswordRecoveryRequestEntity])],
  controllers: [AuthController],
  providers: [AuthService, SessionAuthService, PasswordRecoveryService, PasswordRecoveryCleanupService, ChangePasswordService, ChangePasswordAdmissionGuard, AuthCryptoService, RateLimitService, VerificationEmailService, RegistrationCleanupService, SecurityEventLogger, JsonContentTypeGuard],
  exports: [SessionAuthService, JsonContentTypeGuard],
})
export class AuthModule {}
