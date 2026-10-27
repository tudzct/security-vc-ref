import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { accountProfileError } from './account-error';

@Injectable()
export class ProfileRequestGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const errors: Record<string, string[]> = {};
    if (Object.keys(request.query).length > 0) errors.query = ['Query parameters are not accepted.'];
    if (request.method === 'GET' && this.hasBody(request.body)) errors.body = ['A request body is not accepted.'];
    if (Object.keys(errors).length > 0) throw accountProfileError.validation(errors);
    return true;
  }

  private hasBody(value: unknown): boolean {
    if (value === undefined || value === null || value === '') return false;
    return typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length > 0;
  }
}
