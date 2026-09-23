import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { Customer, CustomerSession, PendingRegistration, RateLimitEvent } from './auth.entities';
import { AuthService } from './auth.service';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';
import { PendingRegistrationCleanupService } from './pending-registration-cleanup.service';
import { SessionCleanupService } from './session-cleanup.service';
@Module({imports:[TypeOrmModule.forFeature([Customer,CustomerSession,PendingRegistration,RateLimitEvent])],controllers:[AuthController],providers:[AuthService,VerificationEmailService,RateLimitService,PendingRegistrationCleanupService,SessionCleanupService]})
export class AuthModule {}
