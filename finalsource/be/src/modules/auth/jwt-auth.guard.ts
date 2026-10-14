import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request { user: { id: number } }

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const match = /^Bearer (\S+)$/i.exec(request.headers.authorization ?? '');
    if (!match) throw new UnauthorizedException('Unauthorized');
    try {
      const payload: unknown = await this.jwt.verifyAsync(match[1]);
      if (typeof payload !== 'object' || payload === null || !('sub' in payload) || typeof payload.sub !== 'number' || !Number.isInteger(payload.sub) || payload.sub <= 0) {
        throw new UnauthorizedException('Unauthorized');
      }
      request.user = { id: payload.sub };
      return true;
    } catch {
      throw new UnauthorizedException('Unauthorized');
    }
  }
}
