import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';

@Injectable()
export class SecurityAuditInterceptor implements NestInterceptor {
  private readonly logger=new Logger(SecurityAuditInterceptor.name);
  intercept(context:ExecutionContext,next:CallHandler):Observable<unknown>{
    const http=context.switchToHttp(),request=http.getRequest<Request>(),response=http.getResponse<Response>();
    const operation=typeof request.route?.path==='string'?request.route.path:'auth';
    const record=(outcome:'success'|'failure',status:number)=>JSON.stringify({event:'auth.security_outcome',operation,outcome,status});
    return next.handle().pipe(
      tap(()=>this.logger.log(record('success',response.statusCode))),
      catchError((error:unknown)=>{
        const status=typeof error==='object'&&error!==null&&'getStatus'in error&&typeof (error as {getStatus:unknown}).getStatus==='function'?(error as {getStatus:()=>number}).getStatus():500;
        this.logger.warn(record('failure',status));return throwError(()=>error);
      }),
    );
  }
}
