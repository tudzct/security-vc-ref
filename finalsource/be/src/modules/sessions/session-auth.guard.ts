import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { safeMessage, uuidPattern } from './session-data';

export interface SessionIdentity { principalId: string; sessionId: string }
export interface SessionRequest extends Request { sessionIdentity?: SessionIdentity }
@Injectable()
export class SessionAuthGuard implements CanActivate {
  private readonly logger = new Logger('SessionSecurity');
  constructor(private readonly jwt: JwtService, private readonly config: ConfigService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    try {
      const auth = request.headers.authorization;
      if (!auth || !/^Bearer [^\s]+$/.test(auth)) throw new Error('invalid');
      const claims: unknown = await this.jwt.verifyAsync(auth.slice(7), { secret: this.config.getOrThrow<string>('JWT_SECRET'), algorithms: ['HS256'] });
      if (typeof claims !== 'object' || claims === null || !('sub' in claims) || !('sessionId' in claims) || !('exp' in claims)
        || typeof claims.sub !== 'string' || !uuidPattern.test(claims.sub) || typeof claims.sessionId !== 'string' || !uuidPattern.test(claims.sessionId)
        || typeof claims.exp !== 'number' || claims.exp * 1000 <= Date.now()) throw new Error('invalid');
      request.sessionIdentity = { principalId: claims.sub, sessionId: claims.sessionId };
      this.logger.log({ event: 'session_authentication', outcome: 'accepted', scheme: 'bearer_hs256' });
      return true;
    } catch {
      this.logger.warn({ event: 'session_authentication', outcome: 'rejected', scheme: 'bearer_hs256' });
      throw new UnauthorizedException(safeMessage);
    }
  }
}
