import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T> { success: true; message: string; data: T }

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    return next.handle().pipe(map((value): ApiResponse<T> => {
      if (typeof value === 'object' && value !== null && 'message' in value && 'data' in value) {
        const response = value as { message: unknown; data: T };
        if (typeof response.message === 'string') return { success: true, message: response.message, data: response.data };
      }
      return { success: true, message: 'Request completed successfully', data: value };
    }));
  }
}
