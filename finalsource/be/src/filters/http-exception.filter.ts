import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('RequestSecurity');
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const catalogRoute = /^\/api\/v1\/virtual-backgrounds\/?$/.test(request.path);
    const sessionRoute = catalogRoute || /^\/api\/(?:v1\/sessions|adapters\/content\/sessions)\//.test(request.path);
    const status = exception instanceof HttpException ? exception.getStatus() : sessionRoute ? HttpStatus.SERVICE_UNAVAILABLE : HttpStatus.INTERNAL_SERVER_ERROR;
    if (sessionRoute) this.logger.warn({ event: 'session_request_rejected', status, operation: catalogRoute ? 'backgrounds.list' : /\/content-share\/commands$/.test(request.path) ? 'content.control' : /\/adapters\/content\//.test(request.path) ? 'content.adapter' : /\/chat\/messages\/?$/.test(request.path) ? request.method === 'POST' ? 'chat.send' : 'chat.list' : request.method === 'GET' && /\/participants\/?$/.test(request.path) ? 'participants.list' : /\/stage-request-commands$/.test(request.path) ? 'stage.submit' : request.method === 'POST' ? 'join' : 'state' });
    response.status(status).json({ success: false, statusCode: status, message: sessionRoute ? 'The request could not be completed.' : this.safeMessage(exception, status), timestamp: new Date().toISOString(), path: request.url });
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
