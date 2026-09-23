import { BadRequestException, ConflictException, GoneException, HttpException, HttpStatus, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { ForgotPasswordDto, LoginDto, RegisterDto, ResendVerificationDto, ResetPasswordDto, VerifyEmailDto } from './auth.dto';
import { Customer, CustomerSession, PasswordRecoveryRequest, PendingRegistration } from './auth.entities';
import { VerificationEmailService } from './verification-email.service';
import { RateLimitService } from './rate-limit.service';

type SafeError = { code: string; message: string };
@Injectable()
export class AuthService {
  constructor(@InjectRepository(Customer) private customers: Repository<Customer>, @InjectRepository(CustomerSession) private sessions: Repository<CustomerSession>, @InjectRepository(PasswordRecoveryRequest) private recovery: Repository<PasswordRecoveryRequest>, @InjectRepository(PendingRegistration) private pending: Repository<PendingRegistration>, private db: DataSource, private mail: VerificationEmailService, private limiter:RateLimitService) {}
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
  async login(dto: LoginDto, ip: string) {
    const email = dto.email.trim().toLowerCase();
    if (Array.from(dto.password).length < 8 || Buffer.byteLength(dto.password, 'utf8') > 72) {
      this.fail(BadRequestException, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
    await this.limiter.admit([
      { scope: 'LOGIN_EMAIL', subject: email, max: 5, windowMs: 900_000 },
      { scope: 'LOGIN_IP', subject: ip, max: 20, windowMs: 900_000 },
    ], 'Too many sign-in attempts. Please try again later.');
    const customer = await this.customers.createQueryBuilder('customer').addSelect('customer.passwordHash').where('customer.email = :email', { email }).getOne();
    const passwordMatches = customer ? await compare(dto.password, customer.passwordHash) : await compare(dto.password, '$2b$12$KbQiW5sJc6jK5hJ9N0gROe6WxlA7lWECJr2c0wmBMeAJXG8t4Gf1K');
    if (!customer || !passwordMatches || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) this.invalidCredentials();
    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = this.sessionDigest(rawToken);
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    await this.db.transaction(async manager => {
      const repository = manager.getRepository(CustomerSession);
      await repository.delete({ customerId: customer.id });
      await repository.save(repository.create({ customerId: customer.id, tokenHash, expiresAt }));
    });
    return { token: rawToken, message: 'Signed in successfully.', user: this.safeCustomer(customer), session: { expiresAt } };
  }
  async currentSession(rawToken: string | undefined) {
    if (!rawToken) this.unauthenticated();
    const tokenHash = this.sessionDigest(rawToken);
    const session = await this.sessions.createQueryBuilder('session').innerJoinAndSelect('session.customer', 'customer').where('session.token_hash = :tokenHash', { tokenHash }).getOne();
    if (!session || session.expiresAt <= new Date() || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) {
      if (session) await this.sessions.delete({ id: session.id });
      this.unauthenticated();
    }
    return { message: 'Current session retrieved.', user: this.safeCustomer(session.customer), session: { expiresAt: session.expiresAt } };
  }
  async forgotPassword(dto: ForgotPasswordDto, ip: string) {
    const email = dto.email.trim().toLowerCase();
    await this.limiter.admit([
      { scope: 'RECOVERY_EMAIL', subject: email, max: 5, windowMs: 900_000 },
      { scope: 'RECOVERY_IP', subject: ip, max: 20, windowMs: 900_000 },
    ], 'Too many recovery attempts. Please try again later.');
    const customer = await this.customers.findOneBy({ email });
    if (customer?.status === 'ACTIVE' && customer.emailVerifiedAt) {
      const rawCode = randomBytes(32).toString('base64url');
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);
      await this.db.transaction(async manager => {
        const repository = manager.getRepository(PasswordRecoveryRequest);
        const existing = await repository.createQueryBuilder('recovery').addSelect('recovery.codeHash').setLock('pessimistic_write').where('recovery.customer_id = :customerId', { customerId: customer.id }).getOne();
        const values = { customerId: customer.id, codeHash: this.recoveryDigest(rawCode), state: 'PENDING' as const, issuedAt: now, expiresAt, consumedAt: null, invalidatedAt: null, invalidationReason: null, cleanupEligibleAt: new Date(expiresAt.getTime() + 86_400_000) };
        await repository.save(existing ? repository.merge(existing, values) : repository.create(values));
      });
      try { await this.mail.sendRecovery(customer.email, rawCode); } catch { /* HTTP 202 acknowledges processing, not delivery. */ }
    }
    return { message: 'If an eligible account exists, you will receive password recovery instructions by email.', status: 'REQUEST_ACCEPTED' as const };
  }
  async resetPassword(dto: ResetPasswordDto, ip: string) {
    if (Array.from(dto.password).length < 8 || Buffer.byteLength(dto.password, 'utf8') > 72 || dto.password !== dto.confirmPassword) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: dto.password !== dto.confirmPassword ? { confirmPassword: ['Passwords do not match.'] } : undefined });
    }
    await this.limiter.admit([
      { scope: 'RESET_CODE', subject: dto.recoveryCode, max: 5, windowMs: 900_000 },
      { scope: 'RESET_IP', subject: ip, max: 20, windowMs: 900_000 },
    ], 'Too many recovery attempts. Please try again later.');
    const passwordHash = await hash(dto.password, 12);
    await this.db.transaction(async manager => {
      const repository = manager.getRepository(PasswordRecoveryRequest);
      const codeHash = this.recoveryDigest(dto.recoveryCode);
      const request = await repository.createQueryBuilder('recovery').addSelect('recovery.codeHash').setLock('pessimistic_write').where('recovery.code_hash = :codeHash', { codeHash }).getOne();
      if (!request || request.state !== 'PENDING') this.invalidRecoveryLink();
      const now = new Date();
      if (request.expiresAt <= now) throw new GoneException({ code: 'RECOVERY_LINK_EXPIRED', message: 'This recovery link has expired. Please request a new link.' });
      const customerRepository = manager.getRepository(Customer);
      const customer = await customerRepository.createQueryBuilder('customer').setLock('pessimistic_write').where('customer.id = :id', { id: request.customerId }).getOne();
      if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) this.invalidRecoveryLink();
      await customerRepository.update({ id: customer.id }, { passwordHash });
      request.state = 'CONSUMED'; request.consumedAt = now; request.invalidatedAt = null; request.invalidationReason = null; request.cleanupEligibleAt = new Date(now.getTime() + 86_400_000);
      await repository.save(request);
      await manager.getRepository(CustomerSession).delete({ customerId: customer.id });
    });
    return { message: 'Password reset successfully. Please sign in.', status: 'PASSWORD_RESET' as const };
  }
  private sessionDigest(token: string) { return createHmac('sha256', process.env.SESSION_HMAC_SECRET ?? '').update(token).digest(); }
  private recoveryDigest(code: string) { return createHmac('sha256', process.env.RECOVERY_HMAC_SECRET ?? '').update(code).digest(); }
  private safeCustomer(customer: Customer) { return { id: customer.id, fullName: customer.fullName, email: customer.email, status: 'ACTIVE' as const, emailVerified: true as const }; }
  private invalidCredentials(): never { this.fail(UnauthorizedException, 'INVALID_CREDENTIALS', 'Email or password is incorrect.'); }
  private unauthenticated(): never { this.fail(UnauthorizedException, 'UNAUTHENTICATED', 'Please sign in to continue.'); }
  private invalidRecoveryLink(): never { this.fail(BadRequestException, 'INVALID_RECOVERY_LINK', 'This recovery link is invalid or no longer available. Please request a new link.'); }
  private erase(row:PendingRegistration){row.email=null;row.fullName=null;row.passwordHash=null;row.verificationCodeHash=null;row.termsAcceptedAt=null;}
  private async invalidate(row:PendingRegistration,reason:string){row.state='INVALIDATED';row.invalidationReason=reason;row.invalidatedAt=new Date();row.cleanupEligibleAt=new Date(Date.now()+86_400_000);this.erase(row);await this.pending.save(row);}
}
