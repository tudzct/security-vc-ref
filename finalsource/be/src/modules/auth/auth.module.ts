import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRateLimitGuard } from './rate-limit.guard';
import { RateLimitService } from './rate-limit.service';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RateLimitEventEntity } from './entities/rate-limit-event.entity';
import { RateLimitKeyEntity } from './entities/rate-limit-key.entity';
import { RecoveryLinkEntity } from './entities/recovery-link.entity';
import { SmtpVerificationEmailService } from './smtp-verification-email.service';
import { VerificationEmailService } from './verification-email.service';
import { CustomerProfileEntity } from './entities/customer-profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, CustomerProfileEntity, PendingRegistrationEntity, RecoveryLinkEntity, RateLimitKeyEntity, RateLimitEventEntity])],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRateLimitGuard,
    RateLimitService,
    SmtpVerificationEmailService,
    { provide: VerificationEmailService, useExisting: SmtpVerificationEmailService },
  ],
  exports: [AuthService, RateLimitService],
})
export class AuthModule {}
