import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const details = this.details(exception);
    response.status(status).json({
      success: false,
      statusCode: status,
      message: this.safeMessage(exception, status),
      timestamp: new Date().toISOString(),
      path: request.path,
      ...details,
    });
  }

  private details(exception: unknown): Record<string, unknown> {
    if (!(exception instanceof HttpException)) return {};
    const body = exception.getResponse();
    if (typeof body !== 'object' || body === null) return {};
    const candidate = body as Record<string, unknown>;
    const details: Record<string, unknown> = {};
    if (typeof candidate.code === 'string') details.code = candidate.code;
    if (candidate.errors && typeof candidate.errors === 'object') details.errors = candidate.errors;
    return details;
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
