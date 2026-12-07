import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = exception instanceof HttpException ? exception.getResponse() : null;
    const extras = this.safeExtras(body);
    response.status(status).json({
      success: false,
      statusCode: status,
      message: this.safeMessage(exception, status),
      timestamp: new Date().toISOString(),
      path: request.path,
      ...extras,
    });
  }

  private safeExtras(body: unknown): { code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } {
    if (typeof body !== 'object' || body === null) return {};
    const record = body as Record<string, unknown>;
    const extras: { code?: string; errors?: Record<string, string[]>; retryAfterSeconds?: number } = {};
    if (typeof record.code === 'string') extras.code = record.code;
    if (typeof record.retryAfterSeconds === 'number' && Number.isInteger(record.retryAfterSeconds) && record.retryAfterSeconds > 0) {
      extras.retryAfterSeconds = record.retryAfterSeconds;
    }
    if (typeof record.errors === 'object' && record.errors !== null && !Array.isArray(record.errors)) {
      const errors = Object.fromEntries(Object.entries(record.errors as Record<string, unknown>)
        .filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((item) => typeof item === 'string')));
      if (Object.keys(errors).length > 0) extras.errors = errors;
    }
    return extras;
  }

  private safeMessage(exception: unknown, status: number): string {
    if (!(exception instanceof HttpException)) return 'Unable to complete your request. Please try again later.';
    const body = exception.getResponse();
    if (typeof body === 'string') return body;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body.message;
      if (typeof message === 'string') return message;
      if (Array.isArray(message) && message.every((item) => typeof item === 'string')) return 'Please correct the highlighted fields.';
    }
    return status >= 500 ? 'Unable to complete your request. Please try again later.' : 'Please correct the highlighted fields.';
  }
}
