import { CanActivate, ExecutionContext, HttpException, Injectable, Logger } from '@nestjs/common';
import type { Request } from 'express';
import { DataSource } from 'typeorm';
import { RateLimitService, type LimitKey } from './rate-limit.service';

@Injectable()
export class RegistrationRateGuard implements CanActivate {
  private readonly logger = new Logger(RegistrationRateGuard.name);
  constructor(private readonly limits: RateLimitService, private readonly database: DataSource) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const ip = request.socket.remoteAddress ?? 'unknown';
    const body: unknown = request.body;
    const fields = typeof body === 'object' && body !== null ? body as Record<string, unknown> : {};
    const verify = request.path.endsWith('/verify-email');
    const keys: LimitKey[] = [{ scope: verify ? 'VERIFY_IP' : 'REGISTER_IP', value: ip }];
    const id = typeof fields.registrationId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(fields.registrationId) ? fields.registrationId : undefined;
    if (verify && id) keys.push({ scope: 'VERIFY_ID', value: id });
    if (!verify && request.path.endsWith('/register') && typeof fields.email === 'string') {
      const email = fields.email.trim().toLowerCase();
      if (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) keys.push({ scope: 'REGISTER_EMAIL', value: email });
    }
    if (!verify && request.path.endsWith('/resend-verification') && id) {
      const rows: Array<{ email: string | null }> = await this.database.query('SELECT email FROM pending_registrations WHERE id=?', [id]);
      if (rows[0]?.email) keys.push({ scope: 'REGISTER_EMAIL', value: rows[0].email });
    }
    try { await this.limits.admit(keys); }
    catch (error) { if (error instanceof HttpException && error.getStatus() === 429) this.logger.warn('auth.rate_limit.rejected'); throw error; }
    return true;
  }
}
