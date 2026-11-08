import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T> { success: true; message: string; data: T }
interface MessageResult<T> { message: string; data: T }

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T | MessageResult<T>, ApiResponse<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<T | MessageResult<T>>): Observable<ApiResponse<T>> {
    return next.handle().pipe(map((value) => this.isMessageResult(value)
      ? { success: true, message: value.message, data: value.data }
      : { success: true, message: 'Request completed successfully', data: value }));
  }

  private isMessageResult(value: T | MessageResult<T>): value is MessageResult<T> {
    return typeof value === 'object' && value !== null && 'message' in value && 'data' in value && typeof value.message === 'string';
  }
}
