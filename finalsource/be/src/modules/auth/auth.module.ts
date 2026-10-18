import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthCryptoService } from './auth-crypto.service';
import { AuthService } from './auth.service';
import { AuthRateLimitEventEntity } from './entities/auth-rate-limit-event.entity';
import { AuthRateLimitSubjectEntity } from './entities/auth-rate-limit-subject.entity';
import { CustomerEntity } from './entities/customer.entity';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RateLimitService } from './rate-limit.service';
import { RegistrationCleanupService } from './registration-cleanup.service';
import { SecurityEventLogger } from './security-event-logger.service';
import { VerificationEmailService } from './verification-email.service';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, PendingRegistrationEntity, AuthRateLimitSubjectEntity, AuthRateLimitEventEntity])],
  controllers: [AuthController],
  providers: [AuthService, AuthCryptoService, RateLimitService, VerificationEmailService, RegistrationCleanupService, SecurityEventLogger],
})
export class AuthModule {}
