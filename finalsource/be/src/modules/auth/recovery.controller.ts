import { Body, CanActivate, Controller, ExecutionContext, HttpCode, HttpException, Injectable, Logger, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/recovery.dto';
import { loginClientIp } from './login-ip';
import { RecoveryService } from './recovery.service';

@Injectable()
export class RecoveryMediaTypeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request=context.switchToHttp().getRequest<Request>();
    if (!request.is('application/json')) throw new HttpException({code:'UNSUPPORTED_MEDIA_TYPE',message:'Use application/json for this request.'},415);
    return true;
  }
}

@Injectable()
export class RecoveryRateGuard implements CanActivate {
  private readonly logger = new Logger(RecoveryRateGuard.name);
  constructor(private readonly recovery: RecoveryService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request=context.switchToHttp().getRequest<Request>();
    const ip=await loginClientIp(request);
    const keys: Array<{scope:string;value:string}>=request.path.endsWith('/forgot-password') ? [{scope:'FORGOT_IP',value:ip}] : [{scope:'RESET_IP',value:ip}];
    const body: unknown=request.body;
    if(request.path.endsWith('/forgot-password') && typeof body==='object' && body!==null && 'email' in body && typeof body.email==='string') {
      const email=body.email.trim().toLowerCase(); if(email.length>0 && email.length<=254) keys.push({scope:'FORGOT_EMAIL',value:email});
    }
    try { await this.recovery.limit(keys); } catch(error) { if(error instanceof HttpException && error.getStatus()===429) this.logger.warn('auth.recovery.rate_limit.rejected'); const code=typeof error==='object' && error!==null && 'code' in error ? error.code : undefined; if(error instanceof QueryFailedError || (typeof code==='string' && ['ECONNREFUSED','ECONNRESET','ETIMEDOUT','PROTOCOL_CONNECTION_LOST'].includes(code))) throw new HttpException({code:'RECOVERY_SERVICE_UNAVAILABLE',message:'Password recovery is temporarily unavailable. Please try again later.'},503); throw error; }
    return true;
  }
}

@Controller('v1/auth')
@UseGuards(RecoveryMediaTypeGuard, RecoveryRateGuard)
export class RecoveryController {
  private readonly logger = new Logger(RecoveryController.name);
  constructor(private readonly recovery: RecoveryService) {}
  private json(req: Request): void { if (!req.is('application/json')) throw new HttpException({code:'UNSUPPORTED_MEDIA_TYPE',message:'Use application/json for this request.'},415); }
  private async safe(action: Promise<void>, event: 'request' | 'reset'): Promise<void> { try { await action; this.logger.log(`auth.recovery.${event}.success`); } catch(error) { if (error instanceof HttpException && error.getStatus()===429) this.logger.warn('auth.recovery.rate_limit.rejected'); else this.logger.warn(`auth.recovery.${event}.failure`); const code=typeof error==='object' && error!==null && 'code' in error ? error.code : undefined; if (error instanceof QueryFailedError || (typeof code==='string' && ['ECONNREFUSED','ECONNRESET','ETIMEDOUT','PROTOCOL_CONNECTION_LOST'].includes(code))) throw new HttpException({code:'RECOVERY_SERVICE_UNAVAILABLE',message:'Password recovery is temporarily unavailable. Please try again later.'},503); throw error; } }
  @Post('forgot-password') @HttpCode(202)
  async forgot(@Body() body: ForgotPasswordDto, @Req() req: Request, @Res({passthrough:true}) res: Response): Promise<object> { this.json(req); res.setHeader('Cache-Control','no-store'); await this.safe(this.recovery.forgot(body.email), 'request'); return {message:'If an eligible account exists, you will receive password recovery instructions by email.',data:{status:'REQUEST_ACCEPTED'}}; }
  @Post('reset-password') @HttpCode(200)
  async reset(@Body() body: ResetPasswordDto, @Req() req: Request, @Res({passthrough:true}) res: Response): Promise<object> { this.json(req); res.setHeader('Cache-Control','no-store'); await this.safe(this.recovery.reset(body.recoveryCode,body.password), 'reset'); return {message:'Password reset successfully. Please sign in.',data:{status:'PASSWORD_RESET'}}; }
}
