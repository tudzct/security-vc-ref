import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RateLimitService } from './rate-limit.service';
import { RateLimitGuard } from './rate-limit.guard';
import { SecurityAuditInterceptor } from './security-audit.interceptor';
import { VerificationEmailService, MailpitVerificationEmailService } from './verification-email.service';
import { Customer } from './entities/customer.entity';
import { PendingRegistration } from './entities/pending-registration.entity';
import { RateLimitScope } from './entities/rate-limit-scope.entity';
import { RateLimitEvent } from './entities/rate-limit-event.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Customer,PendingRegistration,RateLimitScope,RateLimitEvent]),JwtModule.registerAsync({inject:[ConfigService],useFactory:(config:ConfigService)=>({secret:config.getOrThrow<string>('app.jwtSecret'),signOptions:{algorithm:'HS256',issuer:'clicon-research',audience:'clicon-browser'}})})],
  controllers:[AuthController],
  providers:[AuthService,RateLimitService,RateLimitGuard,SecurityAuditInterceptor,{provide:VerificationEmailService,useClass:MailpitVerificationEmailService}],
})
export class AuthModule{}
