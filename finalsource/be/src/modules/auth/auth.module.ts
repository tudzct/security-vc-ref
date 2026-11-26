import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { BrowserSessionEntity } from './entities/browser-session.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RateLimitEventEntity } from './entities/rate-limit-event.entity';
import { RateLimitScopeEntity } from './entities/rate-limit-scope.entity';
import { RateLimitService } from './rate-limit.service';
import { RegistrationCleanupService } from './registration-cleanup.service';
import { MailpitVerificationEmailService, VERIFICATION_EMAIL_SERVICE } from './verification-email.service';
import { JsonContentTypeGuard } from './json-content-type.guard';
import { PasswordRecoveryRequestEntity } from './entities/password-recovery-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, PendingRegistrationEntity, RateLimitScopeEntity, RateLimitEventEntity, BrowserSessionEntity, PasswordRecoveryRequestEntity])],
  controllers: [AuthController],
  providers: [
    AuthService,
    RateLimitService,
    RegistrationCleanupService,
    JsonContentTypeGuard,
    { provide: VERIFICATION_EMAIL_SERVICE, useClass: MailpitVerificationEmailService },
  ],
  exports: [RateLimitService],
})
export class AuthModule {}
