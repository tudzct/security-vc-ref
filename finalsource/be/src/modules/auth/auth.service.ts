import { BadRequestException, ConflictException, GoneException, HttpException, HttpStatus, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { RegisterDto, ResendVerificationDto, VerifyEmailDto } from './auth.dto';
import { Customer, PendingRegistration } from './auth.entities';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';

type SafeError = { code: string; message: string };
@Injectable()
export class AuthService {
  constructor(@InjectRepository(Customer) private customers: Repository<Customer>, @InjectRepository(PendingRegistration) private pending: Repository<PendingRegistration>, private db: DataSource, private mail: VerificationEmailService, private limiter:RateLimitService) {}
  private fail<T extends Error>(Ctor: new (body: SafeError) => T, code: string, message: string): never { throw new Ctor({ code, message }); }
  private digest(value: string, key = process.env.VERIFICATION_HMAC_SECRET ?? '') { return createHmac('sha256', key).update(value).digest(); }
  private code(id: string, version: number) { const code = randomInt(0, 1_000_000).toString().padStart(6, '0'); return { code, digest: this.digest(`${id}:${version}:${code}`) }; }
  async register(dto: RegisterDto,ip:string) {
    const fullName=dto.fullName.trim(), email=dto.email.trim().toLowerCase();
    await this.limiter.admit([{scope:'SEND_EMAIL',subject:email,max:3,windowMs:900_000},{scope:'SEND_IP',subject:ip,max:10,windowMs:900_000}]);
    if (Buffer.byteLength(dto.password,'utf8')>72 || dto.password!==dto.confirmPassword || !dto.acceptTerms) this.fail(BadRequestException,'VALIDATION_ERROR','Please correct the highlighted fields.');
    if (await this.customers.existsBy({email})) this.fail(ConflictException,'EMAIL_ALREADY_REGISTERED','This email is already registered. Please sign in.');
    const now=new Date(), expiresAt=new Date(now.getTime()+600_000), resendAvailableAt=new Date(now.getTime()+60_000);
    let row=this.pending.create({emailLookupHash:this.digest(email,process.env.LOOKUP_HMAC_SECRET),email,fullName,passwordHash:await hash(dto.password,12),termsAcceptedAt:now,state:'PENDING_DELIVERY',issuedAt:now,expiresAt,verificationAttemptCount:0,codeVersion:1,lastSendAttemptAt:now,resendAvailableAt,cleanupEligibleAt:new Date(expiresAt.getTime()+86_400_000)});
    row=await this.pending.save(row); const next=this.code(row.id,1); row.verificationCodeHash=next.digest; await this.pending.save(row);
    try { await this.mail.send(email,next.code,`${row.id}:1`); }
    catch {
      await this.db.transaction(async manager=>{const repo=manager.getRepository(PendingRegistration);const current=await repo.createQueryBuilder('p').setLock('pessimistic_write').where('p.id=:id',{id:row.id}).getOne();if(current&&current.state==='PENDING_DELIVERY'&&current.codeVersion===1){current.state='INVALIDATED';current.invalidationReason='DELIVERY_FAILED';current.invalidatedAt=new Date();current.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(current);await repo.save(current);}});
      this.fail(ServiceUnavailableException,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');
    }
    const finalized=await this.db.transaction(async manager=>{
      const repo=manager.getRepository(PendingRegistration);
      const current=await repo.createQueryBuilder('p').setLock('pessimistic_write').where('p.id=:id',{id:row.id}).getOne();
      if(!current||current.state!=='PENDING_DELIVERY'||current.codeVersion!==1)return false;
      current.state='PENDING';await repo.save(current);return true;
    });
    if(!finalized)this.fail(ServiceUnavailableException,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');
    return {message:'Verification email sent. Please check your inbox.',registrationId:row.id,email,status:'PENDING_EMAIL_VERIFICATION',expiresAt,resendAvailableAt};
  }
  async verify(dto: VerifyEmailDto,ip:string) {
    await this.limiter.admit([{scope:'VERIFY_REGISTRATION',subject:dto.registrationId,max:5,windowMs:60_000},{scope:'VERIFY_IP',subject:ip,max:30,windowMs:60_000}]);
    const outcome=await this.db.transaction(async manager => {
      const repo=manager.getRepository(PendingRegistration); const row=await repo.createQueryBuilder('p').addSelect(['p.passwordHash','p.verificationCodeHash']).setLock('pessimistic_write').where('p.id=:id',{id:dto.registrationId}).getOne();
      if(!row) this.fail(NotFoundException,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.');
      if(row.state==='CONSUMED') this.fail(ConflictException,'ALREADY_VERIFIED','This email has already been verified. Please sign in.');
      if(row.verificationAttemptCount>=5) this.fail(ConflictException,'VERIFICATION_ATTEMPTS_EXHAUSTED','Too many incorrect verification attempts. Please register again.');
      if(row.expiresAt<=new Date()) this.fail(GoneException,'VERIFICATION_EXPIRED','Your verification code has expired. Please register again.');
      if(row.state!=='PENDING') this.fail(ConflictException,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.');
      const actual=this.digest(`${row.id}:${row.codeVersion}:${dto.code}`); if(!row.verificationCodeHash || !timingSafeEqual(actual,row.verificationCodeHash)){ row.verificationAttemptCount++; if(row.verificationAttemptCount>=5){row.state='INVALIDATED';row.invalidationReason='ATTEMPTS_EXHAUSTED';row.invalidatedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);} await repo.save(row); return {error:row.verificationAttemptCount>=5?'VERIFICATION_ATTEMPTS_EXHAUSTED':'INVALID_VERIFICATION_CODE'} as const;}
      if(!row.email||!row.fullName||!row.passwordHash||!row.termsAcceptedAt) this.fail(ConflictException,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.');
      const customer=await manager.getRepository(Customer).save({fullName:row.fullName,email:row.email,passwordHash:row.passwordHash,status:'ACTIVE',emailVerifiedAt:new Date(),termsAcceptedAt:row.termsAcceptedAt});
      row.state='CONSUMED';row.consumedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);await repo.save(row);
      return {data:{message:'Email verified successfully. Please sign in.',user:{id:customer.id,fullName:customer.fullName,email:customer.email,status:'ACTIVE',emailVerified:true}}} as const;
    });
    if('error' in outcome){if(outcome.error==='VERIFICATION_ATTEMPTS_EXHAUSTED')this.fail(ConflictException,'VERIFICATION_ATTEMPTS_EXHAUSTED','Too many incorrect verification attempts. Please register again.');this.fail(BadRequestException,'INVALID_VERIFICATION_CODE','The verification code is incorrect.');}
    return outcome.data;
  }
  async resend(dto: ResendVerificationDto,ip:string) {
    const candidate=await this.pending.findOneBy({id:dto.registrationId});
    if(candidate?.email)await this.limiter.admit([{scope:'SEND_EMAIL',subject:candidate.email,max:3,windowMs:900_000},{scope:'SEND_IP',subject:ip,max:10,windowMs:900_000}]);
    else await this.limiter.admit([{scope:'SEND_IP',subject:ip,max:10,windowMs:900_000}]);
    const reservation=await this.db.transaction(async manager=>{
      const repo=manager.getRepository(PendingRegistration);const row=await repo.createQueryBuilder('p').addSelect('p.verificationCodeHash').setLock('pessimistic_write').where('p.id=:id',{id:dto.registrationId}).getOne();
      if(!row)this.fail(NotFoundException,'REGISTRATION_NOT_FOUND','Registration not found. Please register again.');
      const now=new Date();if(row.expiresAt<=now)this.fail(GoneException,'VERIFICATION_EXPIRED','Your verification code has expired. Please register again.');
      if(row.state!=='PENDING')this.fail(ConflictException,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.');
      if(row.resendAvailableAt>now){const retryAfterSeconds=Math.max(1,Math.ceil((row.resendAvailableAt.getTime()-now.getTime())/1000));throw new HttpException({code:'RATE_LIMIT_EXCEEDED',message:'Too many requests. Please try again later.',retryAfterSeconds},HttpStatus.TOO_MANY_REQUESTS);}
      if(!row.email)this.fail(ConflictException,'VERIFICATION_NOT_READY','Verification email is not ready. Please try again shortly.');
      const version=row.codeVersion+1,next=this.code(row.id,version);row.codeVersion=version;row.verificationCodeHash=next.digest;row.state='PENDING_DELIVERY';row.lastSendAttemptAt=now;row.resendAvailableAt=new Date(now.getTime()+60_000);await repo.save(row);
      return{id:row.id,email:row.email,code:next.code,version,expiresAt:row.expiresAt,resendAvailableAt:row.resendAvailableAt};
    });
    try{await this.mail.send(reservation.email,reservation.code,`${reservation.id}:${reservation.version}`);}
    catch{
      await this.db.transaction(async manager=>{const repo=manager.getRepository(PendingRegistration);const row=await repo.createQueryBuilder('p').setLock('pessimistic_write').where('p.id=:id',{id:reservation.id}).getOne();if(row&&row.state==='PENDING_DELIVERY'&&row.codeVersion===reservation.version){row.state='INVALIDATED';row.invalidationReason='DELIVERY_FAILED';row.invalidatedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);await repo.save(row);}});
      this.fail(ServiceUnavailableException,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');
    }
    const finalized=await this.db.transaction(async manager=>{const repo=manager.getRepository(PendingRegistration);const row=await repo.createQueryBuilder('p').setLock('pessimistic_write').where('p.id=:id',{id:reservation.id}).getOne();if(!row||row.state!=='PENDING_DELIVERY'||row.codeVersion!==reservation.version)return'superseded' as const;if(row.expiresAt<=new Date()){row.state='INVALIDATED';row.invalidationReason='EXPIRED';row.invalidatedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);await repo.save(row);return'expired' as const;}row.state='PENDING';await repo.save(row);return'ok' as const;});
    if(finalized==='expired')this.fail(GoneException,'VERIFICATION_EXPIRED','Your verification code has expired. Please register again.');
    if(finalized!=='ok')this.fail(ServiceUnavailableException,'VERIFICATION_DELIVERY_FAILED','Unable to send the verification email. Please try again.');
    return{message:'Verification code resent. Please check your inbox.',registrationId:reservation.id,status:'PENDING_EMAIL_VERIFICATION',expiresAt:reservation.expiresAt,resendAvailableAt:reservation.resendAvailableAt};
  }
  private erase(row:PendingRegistration){row.email=null;row.fullName=null;row.passwordHash=null;row.verificationCodeHash=null;row.termsAcceptedAt=null;}
  private async invalidate(row:PendingRegistration,reason:string){row.state='INVALIDATED';row.invalidationReason=reason;row.invalidatedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);await this.pending.save(row);}
}
