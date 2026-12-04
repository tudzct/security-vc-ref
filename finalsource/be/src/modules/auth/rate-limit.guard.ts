import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { PendingRegistrationEntity } from './entities/pending-registration.entity';
import { RateLimitService, type RateLimitBucket } from './rate-limit.service';

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(
    @InjectRepository(PendingRegistrationEntity) private readonly registrations: Repository<PendingRegistrationEntity>,
    private readonly limiter: RateLimitService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { body?: Record<string, unknown> }>();
    const body = request.body ?? {};
    const route = request.route?.path ?? request.path;
    const ip = request.ip || request.socket.remoteAddress || 'unknown';
    const buckets: RateLimitBucket[] = [];
    let cooldown: Date | null = null;

    if (route.endsWith('/register')) {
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
    }
    await this.limiter.admit(buckets, cooldown);
    return true;
  }
}
