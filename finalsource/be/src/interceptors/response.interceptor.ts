import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T> { success: true; message: string; data: T }

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<unknown>> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<unknown>> {
    return next.handle().pipe(map((value) => {
      if(typeof value==='object'&&value!==null&&'message' in value&&typeof value.message==='string'){
        const {message,...data}=value as Record<string,unknown>;
        return{success:true as const,message:message as string,data};
      }
      return{success:true as const,message:'Request completed successfully',data:value};
    }));
  }
}
