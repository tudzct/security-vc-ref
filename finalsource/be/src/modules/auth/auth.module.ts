import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { Customer, PendingRegistration, RateLimitEvent } from './auth.entities';
import { AuthService } from './auth.service';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';
import { PendingRegistrationCleanupService } from './pending-registration-cleanup.service';
@Module({imports:[TypeOrmModule.forFeature([Customer,PendingRegistration,RateLimitEvent])],controllers:[AuthController],providers:[AuthService,VerificationEmailService,RateLimitService,PendingRegistrationCleanupService]})
export class AuthModule {}
