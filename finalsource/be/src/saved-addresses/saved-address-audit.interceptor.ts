import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';

@Injectable()
export class SavedAddressAuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(SavedAddressAuditInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const operation = typeof request.route?.path === 'string' ? request.route.path : 'unmatched';
    const record = (outcome: 'success' | 'failure', status: number) => JSON.stringify({
      event: 'saved_address.security_outcome', operation, outcome, status,
    });

    return next.handle().pipe(
      tap(() => this.logger.log(record('success', response.statusCode))),
      catchError((error: unknown) => {
        const status = typeof error === 'object' && error !== null && 'getStatus' in error &&
          typeof (error as { getStatus: unknown }).getStatus === 'function'
          ? (error as { getStatus: () => number }).getStatus()
          : 500;
        this.logger.warn(record('failure', status));
        return throwError(() => error);
      }),
    );
  }
}
