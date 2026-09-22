import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger=new Logger('SecurityEvent');
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const safe = this.safeBody(exception, status);
    const code=typeof safe.code==='string'?safe.code:'HTTP_ERROR';
    this.logger.warn({event:'security_control_rejection',outcome:'failure',control:status===HttpStatus.TOO_MANY_REQUESTS?'anti_automation':status===HttpStatus.BAD_REQUEST?'input_validation':'business_or_exception_boundary',statusCode:status,code,path:request.path});
    if (status === HttpStatus.TOO_MANY_REQUESTS && typeof safe.retryAfterSeconds === 'number') response.setHeader('Retry-After', String(safe.retryAfterSeconds));
    response.status(status).json({ success: false, statusCode: status, ...safe, timestamp: new Date().toISOString(), path: request.url });
  }

  private safeBody(exception: unknown, status: number): {message:string|string[];code?:string;errors?:Record<string,string[]>;retryAfterSeconds?:number} {
    if (!(exception instanceof HttpException)) return { message: 'Unable to complete your request. Please try again later.', code: 'INTERNAL_ERROR' };
    const body = exception.getResponse();
    if (typeof body === 'string') return { message: body };
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body.message;
      if (typeof message === 'string' || (Array.isArray(message) && message.every((item) => typeof item === 'string'))) {
        const source=body as Record<string,unknown>;const result:{message:string|string[];code?:string;errors?:Record<string,string[]>;retryAfterSeconds?:number}={message};
        if(typeof source.code==='string')result.code=source.code;
        if(typeof source.retryAfterSeconds==='number'&&Number.isInteger(source.retryAfterSeconds)&&source.retryAfterSeconds>0)result.retryAfterSeconds=source.retryAfterSeconds;
        if(source.errors&&typeof source.errors==='object')result.errors=source.errors as Record<string,string[]>;
        return result;
      }
    }
    return { message: status >= 500 ? 'Unable to complete your request. Please try again later.' : 'Request failed' };
  }
}
