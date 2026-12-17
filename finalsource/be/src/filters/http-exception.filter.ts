import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = exception instanceof HttpException ? exception.getResponse() : undefined;
    const domain = typeof body === 'object' && body !== null ? body as Record<string, unknown> : {};
    const code = typeof domain.code === 'string' ? domain.code : status === 400 ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR';
    if (/^\/api\/v1\/account\/browsing-history(?:\/(?:views|preference))?\/?$/i.test(request.path)) {
      this.sendHistoryError(exception, status, code, request, response);
      return;
    }
    const message = code === 'VALIDATION_ERROR' ? 'Please correct the highlighted fields.' : status >= 500 && code !== 'VERIFICATION_DELIVERY_FAILED' && code !== 'AUTH_SERVICE_UNAVAILABLE' && code !== 'RECOVERY_SERVICE_UNAVAILABLE' && code !== 'CATALOG_UNAVAILABLE' && code !== 'CART_UNAVAILABLE' && code !== 'CHECKOUT_UNAVAILABLE' && code !== 'TRACKING_UNAVAILABLE' && code !== 'WISHLIST_UNAVAILABLE' && code !== 'PASSWORD_CHANGE_UNAVAILABLE' ? 'Unable to complete your request. Please try again later.' : this.safeMessage(exception, status);
    const extra: Record<string, unknown> = { code };
    const comparisonUnavailable = code === 'COMPARISON_UNAVAILABLE' && status === 503;
    const profileUnavailable = code === 'PROFILE_UNAVAILABLE' && status === 503;
    const addressUnavailable = code === 'ADDRESS_SERVICE_UNAVAILABLE' && status === 503;
    if (code === 'VALIDATION_ERROR' && typeof domain.errors === 'object') extra.errors = domain.errors;
    if ((code === 'RATE_LIMIT_EXCEEDED' || code === 'PASSWORD_CHANGE_RATE_LIMITED') && typeof domain.retryAfterSeconds === 'number') {
      extra.retryAfterSeconds = domain.retryAfterSeconds;
      response.setHeader('Retry-After', String(domain.retryAfterSeconds));
    }
    response.status(status).json({ success: false, statusCode: status, message: comparisonUnavailable ? 'Product comparison is temporarily unavailable. Please try again later.' : profileUnavailable ? 'Your profile is temporarily unavailable. Please try again later.' : addressUnavailable ? 'Saved addresses are temporarily unavailable. Please try again later.' : message, timestamp: new Date().toISOString(), path: request.path, ...extra });
  }

  private sendHistoryError(exception: unknown, status: number, code: string, request: Request, response: Response): void {
    const parserStatus = typeof exception === 'object' && exception !== null && 'status' in exception ? exception.status : undefined;
    const statusCode = parserStatus === 400 || parserStatus === 413 ? 400 : status;
    const message = statusCode === 400 ? 'Please correct the highlighted fields.'
      : statusCode === 401 ? 'You must sign in to continue.'
      : statusCode === 404 ? 'This product is not available.'
      : statusCode === 409 ? 'Your browsing history changed. Reload to see the latest entries.'
      : statusCode === 503 && code === 'CATALOG_UNAVAILABLE' ? 'The product catalog is temporarily unavailable. Please try again later.'
      : statusCode === 503 ? 'Browsing history is temporarily unavailable. Please try again later.'
      : 'Unable to complete your request. Please try again later.';
    response.setHeader('Cache-Control', 'private, no-store');
    response.status(statusCode).json({ success: false, statusCode, message, timestamp: new Date().toISOString(), path: request.path });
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
