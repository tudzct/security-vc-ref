import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager } from 'typeorm';
import { createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import * as bcrypt from 'bcrypt';
import { Customer } from './entities/customer.entity';
import { PendingRegistration } from './entities/pending-registration.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyDto } from './dto/verify.dto';
import { ResendDto } from './dto/resend.dto';
import { VerificationEmailService } from './verification-email.service';
import { authError, internalError } from './auth-error';
import { RateLimitService } from './rate-limit.service';

const addSeconds=(date:Date,seconds:number)=>new Date(date.getTime()+seconds*1000);
const addHours=(date:Date,hours:number)=>new Date(date.getTime()+hours*3_600_000);
@Injectable()
export class AuthService implements OnModuleInit,OnModuleDestroy {
  private readonly logger=new Logger(AuthService.name);
  private readonly codeKey:string;
  private readonly jwtSecret:string;
  private dummyPasswordHash='';
  private cleanupTimer:ReturnType<typeof setInterval>|undefined;
  constructor(private readonly dataSource:DataSource,private readonly config:ConfigService,private readonly emailService:VerificationEmailService,private readonly jwt:JwtService,private readonly rateLimit:RateLimitService){this.codeKey=config.getOrThrow<string>('app.verificationHmacSecret');this.jwtSecret=config.getOrThrow<string>('app.jwtSecret');}
  async onModuleInit():Promise<void>{await this.cleanupExpired();this.dummyPasswordHash=await bcrypt.hash(randomBytes(32).toString('hex'),12);this.cleanupTimer=setInterval(()=>{void this.cleanupExpired().catch(()=>undefined);},3_600_000);}
  onModuleDestroy():void{if(this.cleanupTimer)clearInterval(this.cleanupTimer);}

  async login(dto:LoginDto,clientIp:string,response:Response):Promise<{message:string;data:Record<string,unknown>}> {
    const reservations=await this.rateLimit.reserveLoginAttempts(dto.email,clientIp);
    try {
      const customer=await this.dataSource.getRepository(Customer).createQueryBuilder('customer').addSelect('customer.passwordHash').where('customer.email = :email',{email:dto.email}).getOne();
      const eligible=!!customer&&customer.status==='ACTIVE'&&customer.emailVerifiedAt instanceof Date;
      const storedHash=eligible&&customer?.passwordHash?customer.passwordHash:this.dummyPasswordHash;
      const passwordMatches=await bcrypt.compare(dto.password,storedHash);
      if(!eligible||!passwordMatches)throw authError(401,'INVALID_CREDENTIALS','Email or password is incorrect.');
      await this.rateLimit.releaseLoginReservations(reservations);
      const issuedAt=Math.floor(Date.now()/1000),expiresAt=issuedAt+8*60*60;
      const token=await this.jwt.signAsync({sub:customer.id,sv:customer.sessionVersion,iat:issuedAt,exp:expiresAt},{secret:this.jwtSecret,algorithm:'HS256',issuer:'clicon-research',audience:'clicon-browser'});
      response.cookie('clicon_session',token,{httpOnly:true,secure:response.req.secure,sameSite:'lax',path:'/api/v1/auth',expires:new Date(expiresAt*1000)});
      return {message:'Signed in successfully.',data:{user:{id:customer.id,fullName:customer.fullName,email:customer.email,status:'ACTIVE',emailVerified:true},session:{expiresAt:new Date(expiresAt*1000).toISOString()}}};
    } catch(error) {
      const status=typeof error==='object'&&error!==null&&'getStatus'in error&&typeof (error as {getStatus:unknown}).getStatus==='function'?(error as {getStatus:()=>number}).getStatus():500;
      if(status!==401&&reservations.length)await this.rateLimit.releaseLoginReservations(reservations);
      if(status===401)throw error;
      if(status===429||status===503)throw error;
      throw authError(503,'AUTH_SERVICE_UNAVAILABLE','Sign-in is temporarily unavailable. Please try again later.');
    }
  }

  async readSession(token:string|null):Promise<{message:string;data:Record<string,unknown>}> {
    if(!token)throw authError(401,'UNAUTHENTICATED','Please sign in to continue.');
    try {
      const claims=await this.jwt.verifyAsync<{sub?:string;exp?:number;sv?:number}>(token,{secret:this.jwtSecret,algorithms:['HS256'],issuer:'clicon-research',audience:'clicon-browser'});
      if(typeof claims.sub!=='string'||!claims.sub||typeof claims.exp!=='number')throw new Error('invalid session claims');
      const customer=await this.dataSource.getRepository(Customer).findOne({where:{id:claims.sub}});
      const tokenVersion=claims.sv??0;
      if(!customer||customer.status!=='ACTIVE'||!(customer.emailVerifiedAt instanceof Date)||!Number.isInteger(tokenVersion)||tokenVersion!==customer.sessionVersion)throw authError(401,'UNAUTHENTICATED','Please sign in to continue.');
      return {message:'Current session retrieved.',data:{user:{id:customer.id,fullName:customer.fullName,email:customer.email,status:'ACTIVE',emailVerified:true},session:{expiresAt:new Date(claims.exp*1000).toISOString()}}};
    } catch(error) {
      if(typeof error==='object'&&error!==null&&'getStatus'in error&&typeof (error as {getStatus:unknown}).getStatus==='function')throw error;
      if(typeof error==='object'&&error!==null&&'name'in error&&['TokenExpiredError','JsonWebTokenError','NotBeforeError'].includes(String((error as {name:unknown}).name)))throw authError(401,'UNAUTHENTICATED','Please sign in to continue.');
      throw authError(503,'AUTH_SERVICE_UNAVAILABLE','Sign-in is temporarily unavailable. Please try again later.');
    }
  }

  async register(dto:RegisterDto):Promise<{message:string;data:Record<string,unknown>}> {
    const fullName=dto.fullName.trim(),email=dto.email.trim().toLowerCase();
    if(dto.password!==dto.confirmPassword) throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{confirmPassword:['Passwords do not match.']}});
    if(dto.acceptTerms!==true) throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{acceptTerms:['You must accept the terms to continue.']}});
    if(Array.from(fullName).length<2||Array.from(fullName).length>100||email.length>254) throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{fullName:['Enter a name between 2 and 100 characters.']}});
    if(Buffer.byteLength(dto.password,'utf8')>72||Array.from(dto.password).length<8) throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{password:['Password must contain at least 8 characters and no more than 72 UTF-8 bytes.']}});
    const now=new Date(),id=randomUUID(),code=this.newCode(),version=1;
    const passwordHash=await bcrypt.hash(dto.password,12),digest=this.codeDigest(id,version,code);
    try {
      await this.dataSource.transaction(async(manager)=>{
        await this.lockEmail(manager,email);
        const active=await manager.getRepository(Customer).createQueryBuilder('customer').where('customer.email = :email',{email}).getOne();
        if(active) throw authError(409,'EMAIL_ALREADY_REGISTERED','This email is already registered. Please sign in.');
        await manager.getRepository(PendingRegistration).createQueryBuilder().update().set({state:'INVALIDATED',isCurrentRegistration:false,invalidatedAt:now,invalidationReason:'SUPERSEDED',cleanupEligibleAt:addHours(now,24),normalizedEmail:null,fullName:null,passwordHash:null,termsAcceptedAt:null,verificationCodeHmac:null}).where('normalized_email = :email AND is_current_registration = 1',{email}).execute();
        const row=manager.getRepository(PendingRegistration).create({id,normalizedEmail:email,fullName,passwordHash,termsAcceptedAt:now,verificationCodeHmac:digest,issuedAt:now,expiresAt:addSeconds(now,600),verificationAttemptCount:0,codeVersion:version,lastSendAttemptAt:now,resendAvailableAt:addSeconds(now,60),invalidatedAt:null,invalidationReason:null,consumedAt:null,cleanupEligibleAt:addHours(addSeconds(now,600),24),state:'PENDING_DELIVERY',isCurrentRegistration:true});
        await manager.getRepository(PendingRegistration).save(row);
      });
    } catch(error){if(this.isAuthError(error))throw error;if(this.isDuplicate(error))throw authError(409,'EMAIL_ALREADY_REGISTERED','This email is already registered. Please sign in.');throw internalError();}
    const expiresAt=addSeconds(now,600),resendAvailableAt=addSeconds(now,60);
    try { await this.emailService.send({recipient:email,code,registrationId:id,codeVersion:version,expiresAt}); }
    catch { await this.invalidateDelivery(id,version);throw authError(503,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.'); }
    const finalized=await this.dataSource.getRepository(PendingRegistration).createQueryBuilder().update().set({state:'PENDING'}).where('id=:id AND code_version=:version AND state=:state AND is_current_registration=1 AND expires_at>:now',{id,version,state:'PENDING_DELIVERY',now:new Date()}).execute();
    if(finalized.affected!==1){await this.invalidateDelivery(id,version);throw authError(503,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');}
    return {message:'Verification email sent. Please check your inbox.',data:{registrationId:id,email,status:'PENDING_EMAIL_VERIFICATION',expiresAt:expiresAt.toISOString(),resendAvailableAt:resendAvailableAt.toISOString()}};
  }

  async verify(dto:VerifyDto):Promise<{message:string;data:Record<string,unknown>}> {
    const result=await this.dataSource.transaction(async(manager)=>{
      const repo=manager.getRepository(PendingRegistration);
      const row=await repo.createQueryBuilder('registration').addSelect('registration.passwordHash').addSelect('registration.verificationCodeHmac').setLock('pessimistic_write').where('registration.id=:id',{id:dto.registrationId}).getOne();
      if(!row) return {error:authError(404,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.')};
      const stateError=this.getStateError(row,new Date());if(stateError){if(stateError.getStatus()===410)await this.eraseAsInvalidated(manager,row,'EXPIRED');return {error:stateError};}
      if(!row.verificationCodeHmac)return {error:internalError()};
      const submitted=this.codeDigest(row.id,row.codeVersion,dto.code);
      const expected=Buffer.from(row.verificationCodeHmac,'hex'),actual=Buffer.from(submitted,'hex');
      if(expected.length!==actual.length||!timingSafeEqual(expected,actual)){
        const attempts=row.verificationAttemptCount+1;
        if(attempts>=5){await this.eraseAsInvalidated(manager,row,'ATTEMPTS_EXHAUSTED',attempts);return {error:authError(409,'VERIFICATION_ATTEMPTS_EXHAUSTED','Too many incorrect verification attempts. Please register again.')}};
        await repo.update({id:row.id},{verificationAttemptCount:attempts});
        return {error:authError(400,'INVALID_VERIFICATION_CODE','The verification code is incorrect.')};
      }
      if(!row.normalizedEmail||!row.fullName||!row.passwordHash||!row.termsAcceptedAt)return {error:internalError()};
      const customerId=randomUUID(),now=new Date();
      try {
        await manager.getRepository(Customer).insert({id:customerId,fullName:row.fullName,email:row.normalizedEmail,passwordHash:row.passwordHash,status:'ACTIVE',emailVerifiedAt:now,termsAcceptedAt:row.termsAcceptedAt});
      } catch(error){if(this.isDuplicate(error))return {error:authError(409,'EMAIL_ALREADY_REGISTERED','This email is already registered. Please sign in.')};throw error;}
      row.state='CONSUMED';row.consumedAt=now;row.cleanupEligibleAt=addHours(now,24);row.isCurrentRegistration=false;row.normalizedEmail=null;row.fullName=null;row.passwordHash=null;row.termsAcceptedAt=null;row.verificationCodeHmac=null;
      await repo.save(row);
      return {data:{user:{id:customerId,fullName:row.fullName,email:row.normalizedEmail,status:'ACTIVE',emailVerified:true}}};
    }).catch(error=>{if(this.isAuthError(error))throw error;throw internalError();});
    if('error'in result)throw result.error;
    const payload=result.data as {user:{id:string;fullName:string|null;email:string|null;status:string;emailVerified:boolean}};
    // The active account values are read from the committed row, never from client input.
    const customer=await this.dataSource.getRepository(Customer).findOne({where:{id:payload.user.id}});
    if(!customer)throw internalError();
    return {message:'Email verified successfully. Please sign in.',data:{user:{id:customer.id,fullName:customer.fullName,email:customer.email,status:'ACTIVE',emailVerified:true}}};
  }

  async resend(dto:ResendDto):Promise<{message:string;data:Record<string,unknown>}> {
    const prepared=await this.dataSource.transaction(async(manager)=>{
      const repo=manager.getRepository(PendingRegistration);
      const row=await repo.createQueryBuilder('registration').addSelect('registration.verificationCodeHmac').setLock('pessimistic_write').where('registration.id=:id',{id:dto.registrationId}).getOne();
      if(!row)return {error:authError(404,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.')};
      const now=new Date(),stateError=this.getStateError(row,now);if(stateError){if(stateError.getStatus()===410)await this.eraseAsInvalidated(manager,row,'EXPIRED');return {error:stateError};}
      if(row.state!=='PENDING'||!row.normalizedEmail)return {error:authError(409,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.')};
      if(row.verificationAttemptCount>=5)return {error:authError(409,'VERIFICATION_ATTEMPTS_EXHAUSTED','Too many incorrect verification attempts. Please register again.')};
      if(row.resendAvailableAt>now)return {error:authError(429,'RATE_LIMIT_EXCEEDED','Too many requests. Please try again later.',{retryAfterSeconds:Math.max(1,Math.ceil((row.resendAvailableAt.getTime()-now.getTime())/1000))})};
      const old=row.verificationCodeHmac;const oldVersion=row.codeVersion;let code='',digest='',version=oldVersion+1;
      for(let attempt=0;attempt<20;attempt++){
        code=this.newCode();
        if(this.codeDigest(row.id,oldVersion,code)===old)continue;
        digest=this.codeDigest(row.id,version,code);
        break;
      }
      if(!code||!digest)return {error:internalError()};
      row.codeVersion=version;row.verificationCodeHmac=digest;row.state='PENDING_DELIVERY';row.lastSendAttemptAt=now;row.resendAvailableAt=addSeconds(now,60);
      await repo.save(row);
      return {id:row.id,email:row.normalizedEmail,code,version,expiresAt:row.expiresAt,resendAvailableAt:row.resendAvailableAt};
    }).catch(error=>{if(this.isAuthError(error))throw error;throw internalError();});
    if('error'in prepared)throw prepared.error;
    try {await this.emailService.send({recipient:prepared.email,code:prepared.code,registrationId:prepared.id,codeVersion:prepared.version,expiresAt:prepared.expiresAt});}
    catch {await this.invalidateDelivery(prepared.id,prepared.version);throw authError(503,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');}
    const now=new Date();
    const result=await this.dataSource.getRepository(PendingRegistration).createQueryBuilder().update().set({state:'PENDING'}).where('id=:id AND code_version=:version AND state=:state AND is_current_registration=1 AND expires_at>:now',{id:prepared.id,version:prepared.version,state:'PENDING_DELIVERY',now}).execute();
    if(result.affected!==1){await this.invalidateDelivery(prepared.id,prepared.version);if(prepared.expiresAt<=now)throw authError(410,'VERIFICATION_EXPIRED','Your verification code has expired. Please register again.');throw authError(503,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');}
    return {message:'Verification code resent. Please check your inbox.',data:{registrationId:prepared.id,status:'PENDING_EMAIL_VERIFICATION',expiresAt:prepared.expiresAt.toISOString(),resendAvailableAt:prepared.resendAvailableAt.toISOString()}};
  }

  private async lockEmail(manager:EntityManager,email:string):Promise<void>{
    const key=this.config.getOrThrow<string>('app.limiterHmacSecret');const hash=createHmac('sha256',key).update(`EMAIL:${email}`).digest('hex');
    await manager.query("INSERT INTO rate_limit_scopes (scope_type,key_hash) VALUES ('EMAIL',?) ON DUPLICATE KEY UPDATE updated_at=updated_at",[hash]);
    await manager.query("SELECT id FROM rate_limit_scopes WHERE scope_type='EMAIL' AND key_hash=? FOR UPDATE",[hash]);
  }
  private newCode():string{return randomInt(0,1_000_000).toString().padStart(6,'0');}
  private codeDigest(id:string,version:number,code:string):string{return createHmac('sha256',this.codeKey).update(`${id}:${version}:${code}`).digest('hex');}
  private getStateError(row:PendingRegistration,now:Date){
    if(row.state==='CONSUMED')return authError(409,'ALREADY_VERIFIED','This email has already been verified. Please sign in.');
    if(row.state==='INVALIDATED')return row.invalidationReason==='ATTEMPTS_EXHAUSTED'?authError(409,'VERIFICATION_ATTEMPTS_EXHAUSTED','Too many incorrect verification attempts. Please register again.'):authError(404,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.');
    if(row.expiresAt<=now)return authError(410,'VERIFICATION_EXPIRED','Your verification code has expired. Please register again.');
    if(row.state==='PENDING_DELIVERY')return authError(409,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.');
    if(row.state!=='PENDING')return authError(404,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.');
    return null;
  }
  private async eraseAsInvalidated(manager:EntityManager,row:PendingRegistration,reason:string,attempts=row.verificationAttemptCount):Promise<void>{
    const now=new Date();row.state='INVALIDATED';row.isCurrentRegistration=false;row.invalidatedAt=now;row.invalidationReason=reason;row.verificationAttemptCount=attempts;row.cleanupEligibleAt=reason==='EXPIRED'?addHours(row.expiresAt,24):addHours(now,24);row.normalizedEmail=null;row.fullName=null;row.passwordHash=null;row.termsAcceptedAt=null;row.verificationCodeHmac=null;await manager.getRepository(PendingRegistration).save(row);
  }
  private async invalidateDelivery(id:string,version:number):Promise<void>{
    const now=new Date();await this.dataSource.getRepository(PendingRegistration).createQueryBuilder().update().set({state:'INVALIDATED',isCurrentRegistration:false,invalidatedAt:now,invalidationReason:'DELIVERY_FAILED',cleanupEligibleAt:addHours(now,24),normalizedEmail:null,fullName:null,passwordHash:null,termsAcceptedAt:null,verificationCodeHmac:null}).where('id=:id AND code_version=:version AND state=:state',{id,version,state:'PENDING_DELIVERY'}).execute();
  }
  private isAuthError(error:unknown):boolean{return typeof error==='object'&&error!==null&&'getStatus'in error&&typeof (error as {getStatus:unknown}).getStatus==='function';}
  private isDuplicate(error:unknown):boolean{return typeof error==='object'&&error!==null&&'code'in error&&(error as {code:unknown}).code==='ER_DUP_ENTRY';}
  private async cleanupExpired():Promise<void>{
    const now=new Date();
    try {
      await this.dataSource.transaction(async(manager)=>{
        await manager.query("UPDATE pending_registrations SET state='INVALIDATED', is_current_registration=0, invalidated_at=COALESCE(invalidated_at, expires_at), invalidation_reason=COALESCE(invalidation_reason,'EXPIRED'), cleanup_eligible_at=COALESCE(invalidated_at, expires_at) + INTERVAL 24 HOUR, normalized_email=NULL, full_name=NULL, password_hash=NULL, terms_accepted_at=NULL, verification_code_hmac=NULL WHERE expires_at<=? AND state IN ('PENDING','PENDING_DELIVERY') LIMIT 250",[now]);
        await manager.query('DELETE FROM pending_registrations WHERE cleanup_eligible_at<=? AND state IN (\'CONSUMED\',\'INVALIDATED\') LIMIT 250',[now]);
        await manager.query('DELETE FROM rate_limit_events WHERE id IN (SELECT id FROM (SELECT id FROM rate_limit_events WHERE expires_at<=? ORDER BY expires_at,id LIMIT 1000) AS expired_events)',[now]);
        await manager.query('DELETE FROM rate_limit_scopes WHERE id IN (SELECT scope_id FROM (SELECT s.id AS scope_id FROM rate_limit_scopes s LEFT JOIN rate_limit_events e ON e.rate_limit_scope_id=s.id WHERE e.id IS NULL AND s.updated_at<=? ORDER BY s.updated_at,s.id LIMIT 250) AS unused_scopes)',[addHours(now,-24)]);
      });
    } catch { this.logger.warn('UC-001 cleanup deferred'); throw internalError(); }
  }
}
