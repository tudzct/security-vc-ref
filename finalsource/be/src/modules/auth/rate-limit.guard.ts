import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RateLimitService, type RateLimitBucket } from './rate-limit.service';
import { AuthService } from './auth.service';
import type { Response } from 'express';

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(
    @InjectRepository(PendingRegistrationEntity) private readonly registrations: Repository<PendingRegistrationEntity>,
    private readonly limiter: RateLimitService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const rawBody: unknown = request.body;
    const body = this.isRecord(rawBody) ? rawBody : {};
    const route = request.path;
    const ip = request.ip || request.socket.remoteAddress || 'unknown';
    const buckets: RateLimitBucket[] = [];
    let cooldown: Date | null = null;

    let throttleMessage = 'Too many requests. Please try again later.';
    let throttleCode = 'RATE_LIMIT_EXCEEDED';
    if (route.endsWith('/login')) {
      const contentType = request.headers['content-type'];
      if (!contentType || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
        throw new HttpException({
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Use application/json for this request.',
        }, 415);
      }
      if (typeof body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
        buckets.push({ scope: 'normalized_email', subject: body.email.trim().toLowerCase(), limit: 5, windowMs: 15 * 60_000 });
      }
      throttleMessage = 'Too many sign-in attempts. Please try again later.';
    } else if (route.endsWith('/register')) {
      buckets.push({ scope: 'client_ip', subject: ip, limit: 10, windowMs: 15 * 60_000 });
      if (typeof body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
        buckets.push({ scope: 'normalized_email', subject: body.email.trim().toLowerCase(), limit: 3, windowMs: 15 * 60_000 });
      }
    } else if (route.endsWith('/verify-email')) {
      buckets.push({ scope: 'client_ip', subject: ip, limit: 30, windowMs: 60_000 });
      if (typeof body.registrationId === 'string' && isUUID(body.registrationId, '4')) {
        buckets.push({ scope: 'registration_id', subject: body.registrationId, limit: 5, windowMs: 60_000 });
      }
    } else if (route.endsWith('/resend-verification')) {
      buckets.push({ scope: 'client_ip', subject: ip, limit: 10, windowMs: 15 * 60_000 });
      if (typeof body.registrationId === 'string' && isUUID(body.registrationId, '4')) {
        const pending = await this.registrations.createQueryBuilder('pending')
          .select(['pending.id', 'pending.email', 'pending.resendAvailableAt'])
          .where('pending.id = :id', { id: body.registrationId })
          .getOne();
        if (pending?.email) {
          buckets.push({ scope: 'normalized_email', subject: pending.email, limit: 3, windowMs: 15 * 60_000 });
        }
        if (pending?.resendAvailableAt) cooldown = pending.resendAvailableAt;
      }
    } else if (route.endsWith('/forgot-password')) {
      const contentType = request.headers['content-type'];
      if (!contentType || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
        throw new HttpException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' }, 415);
      }
      buckets.push({ scope: 'client_ip', subject: ip, limit: 10, windowMs: 15 * 60_000 });
      if (typeof body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
        buckets.push({ scope: 'normalized_email', subject: body.email.trim().toLowerCase(), limit: 3, windowMs: 15 * 60_000 });
      }
      throttleMessage = 'Too many recovery attempts. Please try again later.';
    } else if (route.endsWith('/reset-password')) {
      const contentType = request.headers['content-type'];
      if (!contentType || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
        throw new HttpException({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' }, 415);
      }
      buckets.push({ scope: 'client_ip', subject: ip, limit: 30, windowMs: 60_000 });
      if (typeof body.recoveryCode === 'string' && body.recoveryCode.length > 0) {
        buckets.push({ scope: 'recovery_link', subject: body.recoveryCode, limit: 5, windowMs: 60_000 });
      }
      throttleMessage = 'Too many recovery attempts. Please try again later.';
    } else if (route.endsWith('/change-password')) {
      const customer = await this.authService.getPasswordChangeAccount(request, response);
      buckets.push({ scope: 'password_change_account', subject: customer.id, limit: 5, windowMs: 15 * 60_000 });
      buckets.push({ scope: 'password_change_ip', subject: ip, limit: 30, windowMs: 15 * 60_000 });
      throttleMessage = 'Too many password-change attempts. Please try again later.';
      throttleCode = 'PASSWORD_CHANGE_RATE_LIMITED';
    }
    if (buckets.length > 0) {
      const dependencyFailure = route.endsWith('/change-password')
        ? new HttpException({
          code: 'PASSWORD_CHANGE_UNAVAILABLE',
          message: 'Password change is temporarily unavailable. Please try again later.',
        }, 503)
        : route.endsWith('/login')
        ? new HttpException({
          code: 'AUTH_SERVICE_UNAVAILABLE',
          message: 'Sign-in is temporarily unavailable. Please try again later.',
        }, 503)
        : undefined;
      await this.limiter.admit(buckets, cooldown, throttleMessage, dependencyFailure, response, throttleCode);
    }
    return true;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
