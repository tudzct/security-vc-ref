import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { accountOrderError } from './account-order-error';

@Injectable()
export class AccountOrderRequestGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const errors: Record<string, string[]> = {};
    const keys = Object.keys(request.query);
    if (keys.some((key) => key !== 'page')) errors.query = ['Only the page query parameter is accepted.'];
    if ('page' in request.query) {
      const page = request.query.page;
      if (typeof page !== 'string' || !/^[1-9]\d{0,6}$/.test(page) || Number(page) > 1_000_000) {
        errors.page = ['Page must be an integer from 1 to 1000000.'];
      }
    }
    if (this.hasBody(request.body)) errors.body = ['A request body is not accepted.'];
    if (Object.keys(errors).length > 0) throw accountOrderError.validation(errors);
    return true;
  }

  private hasBody(value: unknown): boolean {
    if (value === undefined || value === null || value === '') return false;
    return typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length > 0;
  }
}
