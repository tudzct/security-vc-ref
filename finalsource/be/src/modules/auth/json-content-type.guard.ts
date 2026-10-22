import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { authError } from './auth-error';

@Injectable()
export class JsonContentTypeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers['content-type'];
    const mediaType = typeof header === 'string' ? header.split(';', 1)[0].trim().toLowerCase() : '';
    if (mediaType !== 'application/json') throw authError.unsupportedMediaType();
    return true;
  }
}
