import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const details = this.safeDetails(exception);
    if (typeof details.retryAfterSeconds === 'number') response.setHeader('Retry-After', String(details.retryAfterSeconds));
    response.status(status).json({
      success: false,
      statusCode: status,
      message: details.message ?? this.safeMessage(exception, status),
      timestamp: new Date().toISOString(),
      path: request.path,
      ...(details.code ? { code: details.code } : {}),
      ...(details.errors ? { errors: details.errors } : {}),
      ...(details.retryAfterSeconds ? { retryAfterSeconds: details.retryAfterSeconds } : {}),
    });
  }

  private safeDetails(exception: unknown): { message?: string; code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } {
    if (!(exception instanceof HttpException)) return {};
    const body = exception.getResponse();
    if (typeof body !== 'object' || body === null) return {};
    const record = body as Record<string, unknown>;
    const details: { message?: string; code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } = {};
    if (typeof record.message === 'string') details.message = record.message;
    if (typeof record.code === 'string' && /^[A-Z_]+$/.test(record.code)) details.code = record.code;
    if (typeof record.retryAfterSeconds === 'number' && Number.isInteger(record.retryAfterSeconds) && record.retryAfterSeconds > 0) {
      details.retryAfterSeconds = record.retryAfterSeconds;
    }
    if (typeof record.errors === 'object' && record.errors !== null && !Array.isArray(record.errors)) {
      const entries = Object.entries(record.errors as Record<string, unknown>);
      if (entries.every(([, messages]) => Array.isArray(messages) && messages.every((message) => typeof message === 'string'))) {
        details.errors = Object.fromEntries(entries as Array<[string, string[]]>);
      }
    }
    return details;
  }

  private safeMessage(exception: unknown, status: number): string | string[] {
    if (!(exception instanceof HttpException)) return 'Internal server error';
    const body = exception.getResponse();
    if (typeof body === 'string') return body;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body.message;
      if (typeof message === 'string' || (Array.isArray(message) && message.every((item) => typeof item === 'string'))) return message;
    }
    return status >= 500 ? 'Internal server error' : 'Request failed';
  }
}
