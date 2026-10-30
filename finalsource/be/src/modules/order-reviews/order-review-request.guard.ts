import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { orderReviewError } from './order-review-error';

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class OrderReviewRequestGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const errors: Record<string, string[]> = {};
    const orderId = request.params.orderId;
    if (typeof orderId !== 'string' || !uuidV4.test(orderId)) errors.orderId = ['Order ID must be a UUID.'];
    if ((request.originalUrl || request.url).includes('?')) errors.query = ['Query parameters are not accepted.'];
    if (request.method === 'GET' && this.hasBody(request.body)) errors.body = ['A request body is not accepted.'];
    if (request.method !== 'GET' && request.method !== 'POST') errors.method = ['Request method is not accepted.'];
    if (Object.keys(errors).length > 0) throw orderReviewError.validation(errors);
    return true;
  }

  private hasBody(value: unknown): boolean {
    if (value === undefined || value === null || value === '') return false;
    return typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length > 0;
  }
}
