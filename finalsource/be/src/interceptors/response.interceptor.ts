import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import type { Response } from 'express';

export interface ApiResponse<T> { success: true; message: string; data: T }

export class CommittedResponse<T> {
  constructor(readonly status: number, readonly envelope: ApiResponse<T>) {}
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    return next.handle().pipe(map((data) => {
      if (data instanceof CommittedResponse) {
        context.switchToHttp().getResponse<Response>().status(data.status);
        return data.envelope as ApiResponse<T>;
      }
      return { success: true as const, message: 'Request completed successfully', data };
    }));
  }
}
