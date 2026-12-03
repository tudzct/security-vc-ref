import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { DataSource } from 'typeorm';
import { RateLimitService } from './rate-limit.service';
import { AuthService } from './auth.service';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly limiter: RateLimitService, private readonly dataSource: DataSource, private readonly auth: AuthService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request=context.switchToHttp().getRequest<Request>();
    const path=request.path;
    const action=path.endsWith('/verify-email')?'VERIFY':path.endsWith('/register')||path.endsWith('/resend-verification')?'REGISTER_OR_RESEND':path.endsWith('/forgot-password')?'RECOVERY_REQUEST':path.endsWith('/reset-password')?'RECOVERY_RESET':request.method==='POST'&&path.endsWith('/change-password')?'PASSWORD_CHANGE':null;
    if (!action) return true;
    let resendEmail: string | null=null;
    if (path.endsWith('/resend-verification') && typeof request.body?.registrationId==='string') {
      try {
        const rows: Array<{normalized_email:string|null}> = await this.dataSource.query('SELECT normalized_email FROM pending_registrations WHERE id=? LIMIT 1',[request.body.registrationId]);
        resendEmail=rows[0]?.normalized_email ?? null;
      } catch { throw new Error('Rate-limit storage unavailable'); }
    }
    const ip=request.ip || request.socket.remoteAddress || 'unknown';
    let customerId:string|undefined;
    if(action==='PASSWORD_CHANGE'){
      const cookieHeader=request.headers.cookie??'';
      const cookie=cookieHeader.split(';').map((part)=>part.trim()).find((part)=>part.startsWith('clicon_session='));
      const session=await this.auth.getPasswordChangeSession(cookie?cookie.slice('clicon_session='.length):null);
      customerId=session.customerId;
    }
    const scopes=await this.limiter.makeScopes(action,ip,request.body,resendEmail,customerId);
    await this.limiter.admit(action,scopes);
    return true;
  }
}
