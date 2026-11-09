import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { AuthError } from './auth-error';

@Injectable()
export class JsonContentTypeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!request.is('application/json')) {
      throw new AuthError(415, { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Use application/json for this request.' });
    }
    return true;
  }
}
