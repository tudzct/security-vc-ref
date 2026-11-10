import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = this.safeBody(exception, status);
    if (status === 429 && typeof body.retryAfterSeconds === 'number') response.setHeader('Retry-After', String(body.retryAfterSeconds));
    const path = (request.originalUrl || request.url).split('?', 1)[0];
    this.logCatalogSecurityEvent(request, path, status);
    response.status(status).json({ success: false, statusCode: status, ...body, timestamp: new Date().toISOString(), path });
  }

  private logCatalogSecurityEvent(request: Request, path: string, statusCode: number): void {
    const routeFamily = path === '/api/v1/catalog/filters' ? 'catalog_filters'
      : path === '/api/v1/products' ? 'products'
        : path.startsWith('/api/v1/products/') ? 'product_detail'
          : path === '/api/v1/help/topics' ? 'help_topics'
            : path === '/api/v1/faqs' ? 'faqs'
              : path === '/api/v1/support/requests' ? 'support_requests'
                : path.startsWith('/api/v1/blog/') ? 'blog_public_read'
              : null;
    if (routeFamily === null) return;
    const method = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) ? request.method : 'OTHER';
    const event = routeFamily === 'support_requests'
      ? statusCode >= 500 ? 'support_request_service_failure' : 'support_request_rejected'
      : statusCode >= 500 ? 'public_read_service_failure' : 'public_read_request_rejected';
    const record = { event, routeFamily, method, statusCode };
    if (statusCode >= 500) this.logger.error(record);
    else this.logger.warn(record);
  }

  private safeBody(exception: unknown, status: number): { message: string; code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } {
    if (!(exception instanceof HttpException)) return { message: 'Unable to complete your request. Please try again later.', code: 'INTERNAL_ERROR' };
    const body = exception.getResponse();
    if (typeof body === 'string') return { message: status >= 500 ? 'Unable to complete your request. Please try again later.' : body };
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = typeof body.message === 'string' ? body.message : status >= 500 ? 'Unable to complete your request. Please try again later.' : 'Request failed';
      const result: { message: string; code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } = { message };
      if ('code' in body && typeof body.code === 'string') result.code = body.code;
      if ('errors' in body && this.isFieldErrors(body.errors)) result.errors = body.errors;
      if ('retryAfterSeconds' in body && Number.isInteger(body.retryAfterSeconds) && Number(body.retryAfterSeconds) > 0) result.retryAfterSeconds = Number(body.retryAfterSeconds);
      return result;
    }
    return { message: status >= 500 ? 'Unable to complete your request. Please try again later.' : 'Request failed' };
  }

  private isFieldErrors(value: unknown): value is Record<string, string[]> {
    return typeof value === 'object' && value !== null && Object.values(value).every((messages) => Array.isArray(messages) && messages.length > 0 && messages.every((message) => typeof message === 'string'));
  }
}
