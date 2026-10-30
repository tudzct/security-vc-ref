import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { safeMessage, uuidPattern } from './session-data';

export interface StopMessageKey { kty: 'OKP'; crv: 'Ed25519'; x: string }
export interface SessionIdentity { principalId: string; sessionId: string; stopMessageKey?: StopMessageKey }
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
      // Optional proof key is trusted only after verification of the enclosing session JWT.
      if ('cnf' in claims && claims.cnf && typeof claims.cnf === 'object' && 'jwk' in claims.cnf && claims.cnf.jwk && typeof claims.cnf.jwk === 'object') {
        const jwk = claims.cnf.jwk;
        if ('kty' in jwk && jwk.kty === 'OKP' && 'crv' in jwk && jwk.crv === 'Ed25519' && 'x' in jwk && typeof jwk.x === 'string' && /^[A-Za-z0-9_-]{43}$/.test(jwk.x)) {
          const encoded = Buffer.from(jwk.x, 'base64url');
          if (encoded.length === 32 && encoded.toString('base64url') === jwk.x) request.sessionIdentity.stopMessageKey = { kty: 'OKP', crv: 'Ed25519', x: jwk.x };
        }
      }
      this.logger.log({ event: 'session_authentication', outcome: 'accepted', scheme: 'bearer_hs256' });
      return true;
    } catch {
      this.logger.warn({ event: 'session_authentication', outcome: 'rejected', scheme: 'bearer_hs256' });
      throw new UnauthorizedException(safeMessage);
    }
  }
}
