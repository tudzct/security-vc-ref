import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T> { success: true; message: string; data: T }

interface ApiResult<T> { message: string; data: T }

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    return next.handle().pipe(map((value) => this.isApiResult<T>(value)
      ? { success: true, message: value.message, data: value.data }
      : { success: true, message: 'Request completed successfully', data: value }));
  }

  private isApiResult<R>(value: unknown): value is ApiResult<R> {
    return typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string' && 'data' in value;
  }
}
