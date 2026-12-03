import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T> { success: true; message: string; data: T }

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    return next.handle().pipe(map((data) => {
      if (typeof data === 'object' && data !== null && 'message' in data && 'data' in data && typeof data.message === 'string') {
        return { success: true as const, message: data.message, data: data.data as T };
      }
      return { success: true as const, message: 'Request completed successfully', data };
    }));
  }
}
