import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { browsingHistoryError } from './browsing-history-error';

const getKeys = new Set(['q', 'date', 'page', 'revision']);

@Injectable()
export class BrowsingHistoryRequestGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const errors: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(request.query)) {
      if (request.method !== 'GET' || !getKeys.has(key)) errors[key] = ['This query parameter is not supported.'];
      else if (Array.isArray(value)) errors[key] = ['Provide this query parameter once.'];
    }
    if (request.method === 'GET' && this.hasBody(request.body)) errors.body = ['A request body is not accepted.'];
    if (Object.keys(errors).length > 0) throw browsingHistoryError.validation(errors);
    return true;
  }

  private hasBody(value: unknown): boolean {
    if (value === undefined || value === null || value === '') return false;
    return typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length > 0;
  }
}
