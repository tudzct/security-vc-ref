import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { accountAddressError } from './account-address-error';

@Injectable()
export class AccountAddressRequestGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const errors: Record<string, string[]> = {};
    if (Object.keys(request.query).length > 0) errors.query = ['Query parameters are not accepted.'];
    if (request.method === 'GET' && this.hasBody(request.body)) errors.body = ['A request body is not accepted.'];
    const type = request.params.type;
    if (type !== undefined && type !== 'billing' && type !== 'shipping') errors.type = ['Address type must be billing or shipping.'];
    if (Object.keys(errors).length > 0) throw accountAddressError.validation(errors);
    return true;
  }

  private hasBody(value: unknown): boolean {
    if (value === undefined || value === null || value === '') return false;
    return typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length > 0;
  }
}
