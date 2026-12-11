import { CanActivate, Controller, ExecutionContext, HttpCode, HttpException, Injectable, OnModuleDestroy, OnModuleInit, Post, Req, Res, UseGuards } from '@nestjs/common';
import { createHmac, randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { LoginService } from './login.service';
import { loginClientIp } from './login-ip';

const problem=(status:number,code:string,message:string,extra:Record<string,unknown>={})=>new HttpException({code,message,...extra},status);
const unauth=()=>problem(401,'UNAUTHENTICATED','You must sign in to continue.');
const invalid=(errors?:Record<string,string[]>)=>problem(400,'VALIDATION_ERROR','Please correct the highlighted fields.',errors && Object.keys(errors).length ? {errors} : {});
function token(req:Request):string|undefined {const values=(req.headers.cookie??'').split(';').map(v=>v.trim()).filter(v=>v.startsWith('clicon_session='));return values.length===1?values[0].slice('clicon_session='.length):undefined;}
function secret(name:string):string {const s=process.env[name];if(!s || s.length<32)throw problem(503,'PASSWORD_CHANGE_UNAVAILABLE','Password change is temporarily unavailable. Please try again later.');return s;}
function digest(name:string,prefix:string,value:string):Buffer {return createHmac('sha256',secret(name)).update(prefix).update(value).digest();}
function body(value:unknown):{currentPassword:string;newPassword:string;confirmPassword:string} {
 if(!value || typeof value!=='object' || Array.isArray(value))throw invalid();
 const v=value as Record<string,unknown>;const keys=Object.keys(v);if(keys.length!==3 || !['currentPassword','newPassword','confirmPassword'].every(k=>keys.includes(k) && typeof v[k]==='string'))throw invalid();
 const currentPassword=v.currentPassword as string,newPassword=v.newPassword as string,confirmPassword=v.confirmPassword as string;const errors:Record<string,string[]>={};
 if(!currentPassword || Buffer.byteLength(currentPassword,'utf8')>72)errors.currentPassword=['Enter your current password.'];
 if(Array.from(newPassword).length<8 || Buffer.byteLength(newPassword,'utf8')>72)errors.newPassword=['At least 8 characters, up to 72 UTF-8 bytes.'];
 if(newPassword===currentPassword)errors.newPassword=['Choose a different new password.'];
 if(Array.from(confirmPassword).length<8 || Buffer.byteLength(confirmPassword,'utf8')>72 || confirmPassword!==newPassword)errors.confirmPassword=['Passwords do not match.'];
 if(Object.keys(errors).length)throw invalid(errors);return {currentPassword,newPassword,confirmPassword};
}
@Injectable()
export class PasswordChangeService implements OnModuleInit,OnModuleDestroy {
 private timer?:ReturnType<typeof setInterval>;
 constructor(private readonly db:DataSource,private readonly login:LoginService){}
 onModuleInit():void {this.timer=setInterval(()=>{void this.cleanup().catch(()=>undefined);},3600000);this.timer.unref();}
 onModuleDestroy():void {if(this.timer)clearInterval(this.timer);}
 private async cleanup():Promise<void>{await this.db.query('DELETE FROM password_change_limit_events WHERE expires_at<=UTC_TIMESTAMP(3) LIMIT 500');await this.db.query('DELETE FROM password_change_limit_buckets WHERE expires_at<=UTC_TIMESTAMP(3) LIMIT 500');}
 async admit(req:Request,res:Response):Promise<void>{
  const raw=token(req);let userId:string;try{userId=(await this.login.session(raw)).user.id;}catch(e){if(e instanceof HttpException && e.getStatus()===401)throw unauth();throw e;}
  const ip=await loginClientIp(req);const entries=[{id:digest('LOGIN_LIMIT_HMAC_SECRET','password-change:account:',userId),scope:'ACCOUNT',max:5},{id:digest('LOGIN_LIMIT_HMAC_SECRET','password-change:ip:',ip),scope:'IP',max:30}].sort((a,b)=>Buffer.compare(a.id,b.id));
  const wait=await this.db.transaction(async m=>{const now=new Date();const expires=new Date(now.getTime()+900000);let delay=0;for(const e of entries){await m.query('INSERT INTO password_change_limit_buckets(id,scope,expires_at,created_at,updated_at) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id',[e.id,e.scope,expires,now,now]);await m.query('SELECT id FROM password_change_limit_buckets WHERE id=? FOR UPDATE',[e.id]);const rows:Array<{occurred_at:Date}>=await m.query('SELECT occurred_at FROM password_change_limit_events WHERE bucket_id=? AND expires_at>? ORDER BY occurred_at',[e.id,now]);if(rows.length>=e.max)delay=Math.max(delay,Math.ceil((new Date(rows[rows.length-e.max].occurred_at).getTime()+900000-now.getTime())/1000));}if(delay>0)return delay;for(const e of entries){await m.query('INSERT INTO password_change_limit_events(id,bucket_id,occurred_at,expires_at) VALUES(?,?,?,?)',[randomUUID(),e.id,now,expires]);await m.query('UPDATE password_change_limit_buckets SET expires_at=GREATEST(expires_at,?),updated_at=? WHERE id=?',[expires,now,e.id]);}return 0;});
  if(wait>0){res.setHeader('Retry-After',String(wait));throw problem(429,'PASSWORD_CHANGE_RATE_LIMITED','Too many password-change attempts. Please try again later.',{retryAfterSeconds:wait});}
 }
 async change(req:Request):Promise<void>{
  if(Object.keys(req.query).length)throw invalid();const data=body(req.body);const raw=token(req);if(!raw || !/^[A-Za-z0-9_-]{43}$/.test(raw))throw unauth();const sid=digest('LOGIN_SESSION_HMAC_SECRET','session:',raw);
  const hashed=await bcrypt.hash(data.newPassword,12);
  const result=await this.db.transaction(async m=>{const session:Array<{user_id:string}>=await m.query('SELECT user_id FROM auth_sessions WHERE id=? AND expires_at>UTC_TIMESTAMP(3)',[sid]);if(!session[0])return 'unauth';const users:Array<{password_hash:string;status:string;email_verified_at:Date|null}>=await m.query('SELECT password_hash,status,email_verified_at FROM users WHERE id=? FOR UPDATE',[session[0].user_id]);const u=users[0];if(!u || u.status!=='ACTIVE' || !u.email_verified_at)return 'unauth';const active:Array<{id:Buffer}>=await m.query('SELECT id FROM auth_sessions WHERE id=? AND user_id=? AND expires_at>UTC_TIMESTAMP(3) FOR UPDATE',[sid,session[0].user_id]);if(!active[0])return 'unauth';if(!await bcrypt.compare(data.currentPassword,u.password_hash))return 'incorrect';await m.query('UPDATE users SET password_hash=?,updated_at=? WHERE id=?',[hashed,new Date(),session[0].user_id]);await m.query('UPDATE password_recoveries SET consumed_at=COALESCE(consumed_at,?),updated_at=? WHERE user_id=?',[new Date(),new Date(),session[0].user_id]);await m.query('DELETE FROM auth_sessions WHERE user_id=?',[session[0].user_id]);return 'ok';});
  if(result==='unauth')throw unauth();if(result==='incorrect')throw problem(400,'CURRENT_PASSWORD_INCORRECT','Current password is incorrect.');
 }
}
@Injectable()
export class PasswordChangeGuard implements CanActivate {constructor(private readonly service:PasswordChangeService){}async canActivate(ctx:ExecutionContext):Promise<boolean>{try{await this.service.admit(ctx.switchToHttp().getRequest<Request>(),ctx.switchToHttp().getResponse<Response>());return true;}catch(e){if(e instanceof HttpException)throw e;throw problem(503,'PASSWORD_CHANGE_UNAVAILABLE','Password change is temporarily unavailable. Please try again later.');}}}
@Controller('v1/auth')
export class PasswordChangeController {constructor(private readonly service:PasswordChangeService){}@Post('change-password') @HttpCode(200) @UseGuards(PasswordChangeGuard)
 async change(@Req() req:Request,@Res({passthrough:true}) res:Response):Promise<object>{try{await this.service.change(req);}catch(e){if(e instanceof HttpException)throw e;throw problem(503,'PASSWORD_CHANGE_UNAVAILABLE','Password change is temporarily unavailable. Please try again later.');}res.setHeader('Cache-Control','no-store');res.clearCookie('clicon_session',{path:'/'});return {message:'Password changed successfully. Please sign in.',data:{requiresSignIn:true}};}}
