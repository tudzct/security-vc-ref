import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
export interface ApiResponse<T>{success:true;message:string;data:T}
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T,ApiResponse<T>>{
  intercept(_context:ExecutionContext,next:CallHandler<T>):Observable<ApiResponse<T>>{
    return next.handle().pipe(map((value)=>{
      if(typeof value==='object'&&value!==null&&'message'in value&&'data'in value){
        const result=value as {message:unknown;data:unknown};
        if(typeof result.message==='string')return {success:true,message:result.message,data:result.data} as ApiResponse<T>;
      }
      return {success:true,message:'Request completed successfully',data:value};
    }));
  }
}
