import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager } from 'typeorm';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { Customer } from './entities/customer.entity';
import { PasswordRecoveryLink } from './entities/password-recovery-link.entity';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerificationEmailService } from './verification-email.service';
import { authError } from './auth-error';

const addSeconds=(date:Date,seconds:number)=>new Date(date.getTime()+seconds*1000);
const addHours=(date:Date,hours:number)=>new Date(date.getTime()+hours*3_600_000);
const genericAcceptance='If an eligible account exists, you will receive password recovery instructions by email.';
const invalidLinkMessage='This recovery link is invalid or no longer available. Please request a new link.';

@Injectable()
export class PasswordRecoveryService implements OnModuleInit,OnModuleDestroy {
  private readonly hmacKey:string;
  private readonly logger=new Logger(PasswordRecoveryService.name);
  private cleanupTimer:ReturnType<typeof setInterval>|undefined;

  constructor(
    private readonly dataSource:DataSource,
    private readonly config:ConfigService,
    private readonly emailService:VerificationEmailService,
  ) {
    this.hmacKey=config.getOrThrow<string>('app.verificationHmacSecret');
  }

  async onModuleInit():Promise<void> {
    await this.cleanupExpired().catch(()=>undefined);
    this.cleanupTimer=setInterval(()=>{void this.cleanupExpired().catch(()=>undefined);},3_600_000);
  }

  onModuleDestroy():void { if(this.cleanupTimer)clearInterval(this.cleanupTimer); }

  async requestRecovery(dto:ForgotPasswordDto):Promise<{message:string;data:{status:'REQUEST_ACCEPTED'}}> {
    const email=dto.email.trim().toLowerCase();
    const requestStartedAt=Date.now();
    try {
      // This recipient-independent availability check keeps service status from revealing account eligibility.
      await this.emailService.assertAvailable();
      await this.dataSource.query('SELECT 1');
      await this.dataSource.query('SELECT id FROM customers LIMIT 0');
      await this.dataSource.query('SELECT id FROM password_recovery_links LIMIT 0');
    } catch {
      throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.');
    }

    try {
      const id=randomUUID();
      const code=randomBytes(32).toString('base64url');
      const codeHmac=this.codeDigest(code);
      const issuedAt=new Date();
      const expiresAt=addSeconds(issuedAt,900);
      const cleanupEligibleAt=addHours(expiresAt,24);
      const origin=this.config.getOrThrow<string[]>('app.corsOrigins')[0];
      const linkUrl=new URL('/reset-password',origin);
      linkUrl.searchParams.set('code',code);
      let prepared:{recipient:string}|null;
      try { prepared=await this.dataSource.transaction(async(manager)=>{
        const customer=await manager.getRepository(Customer).createQueryBuilder('customer')
          .setLock('pessimistic_write').where('customer.email = :email',{email}).getOne();
        if(!customer||customer.status!=='ACTIVE'||!(customer.emailVerifiedAt instanceof Date))return null;
        await manager.getRepository(PasswordRecoveryLink).createQueryBuilder().update()
          .set({status:'SUPERSEDED',terminalAt:issuedAt,cleanupEligibleAt:addHours(issuedAt,24)})
          .where('customer_id = :customerId AND status = :status',{customerId:customer.id,status:'ACTIVE'}).execute();
        const recovery=manager.getRepository(PasswordRecoveryLink).create({
          id,customerId:customer.id,codeHmac,status:'ACTIVE',issuedAt,expiresAt,terminalAt:null,cleanupEligibleAt,
        });
        await manager.getRepository(PasswordRecoveryLink).save(recovery);
        return {recipient:customer.email};
      }); } catch {
        this.logger.warn(JSON.stringify({event:'auth.password_recovery',operation:'request',outcome:'persistence_unavailable'}));
        throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.');
      }
      if(prepared){
        void this.emailService.sendRecovery({recipient:prepared.recipient,link:linkUrl.toString(),expiresAt}).catch(()=>{
          this.logger.warn(JSON.stringify({event:'auth.password_recovery',operation:'delivery',outcome:'failed_after_acceptance'}));
        });
      }
      const remaining=Math.max(0,250-(Date.now()-requestStartedAt));
      if(remaining>0)await new Promise<void>(resolve=>setTimeout(resolve,remaining));
      this.logger.log(JSON.stringify({event:'auth.password_recovery',operation:'request',outcome:'accepted'}));
      return {message:genericAcceptance,data:{status:'REQUEST_ACCEPTED'}};
    } catch {
      throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.');
    }
  }

  async resetPassword(dto:ResetPasswordDto):Promise<{message:string;data:{status:'PASSWORD_RESET'}}> {
    if(dto.password!==dto.confirmPassword){
      throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{confirmPassword:['Passwords do not match.']}});
    }
    if(Array.from(dto.password).length<8||Buffer.byteLength(dto.password,'utf8')>72){
      throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.',{errors:{password:['Password must contain at least 8 characters and no more than 72 UTF-8 bytes.']}});
    }
    let passwordHash:string;
    try { passwordHash=await bcrypt.hash(dto.password,12); }
    catch { throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.'); }

    const codeHmac=this.codeDigest(dto.recoveryCode);
    try {
      const initial=await this.dataSource.getRepository(PasswordRecoveryLink).createQueryBuilder('link')
        .addSelect('link.codeHmac').where('link.codeHmac = :codeHmac',{codeHmac}).getOne();
      if(!initial){
        this.logger.warn(JSON.stringify({event:'auth.password_recovery',operation:'reset',outcome:'invalid_link'}));
        throw authError(400,'INVALID_RECOVERY_LINK',invalidLinkMessage);
      }
      const result=await this.dataSource.transaction(async(manager)=>{
        const customer=await manager.getRepository(Customer).createQueryBuilder('customer')
          .setLock('pessimistic_write').where('customer.id = :customerId',{customerId:initial.customerId}).getOne();
        const link=await manager.getRepository(PasswordRecoveryLink).createQueryBuilder('link')
          .addSelect('link.codeHmac').setLock('pessimistic_write')
          .where('link.id = :id AND link.codeHmac = :codeHmac',{id:initial.id,codeHmac}).getOne();
        if(!customer||customer.status!=='ACTIVE'||!(customer.emailVerifiedAt instanceof Date)||!link){
          return {error:authError(400,'INVALID_RECOVERY_LINK',invalidLinkMessage)};
        }
        const now=new Date();
        if(link.status==='EXPIRED'||(link.status==='ACTIVE'&&link.expiresAt<=now)){
          if(link.status==='ACTIVE'){
            link.status='EXPIRED';link.terminalAt=now;link.cleanupEligibleAt=addHours(now,24);
            await manager.getRepository(PasswordRecoveryLink).save(link);
          }
          return {error:authError(410,'RECOVERY_LINK_EXPIRED','This recovery link has expired. Please request a new link.')};
        }
        if(link.status!=='ACTIVE')return {error:authError(400,'INVALID_RECOVERY_LINK',invalidLinkMessage)};

        customer.passwordHash=passwordHash;
        customer.sessionVersion+=1;
        await manager.getRepository(Customer).save(customer);
        link.status='CONSUMED';link.terminalAt=now;link.cleanupEligibleAt=addHours(now,24);
        await manager.getRepository(PasswordRecoveryLink).save(link);
        await manager.getRepository(PasswordRecoveryLink).createQueryBuilder().update()
          .set({status:'SUPERSEDED',terminalAt:now,cleanupEligibleAt:addHours(now,24)})
          .where('customer_id = :customerId AND id <> :id AND status = :status',{customerId:customer.id,id:link.id,status:'ACTIVE'}).execute();
        return {success:true as const};
      });
      if('error'in result&&result.error){
        const status=result.error.getStatus();
        this.logger.warn(JSON.stringify({event:'auth.password_recovery',operation:'reset',outcome:status===410?'expired_link':'invalid_link'}));
        throw result.error;
      }
      this.logger.log(JSON.stringify({event:'auth.password_recovery',operation:'reset',outcome:'completed'}));
      return {message:'Password reset successfully. Please sign in.',data:{status:'PASSWORD_RESET'}};
    } catch(error) {
      if(this.isAuthError(error))throw error;
      throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.');
    }
  }

  private codeDigest(code:string):string {
    return createHmac('sha256',this.hmacKey).update(`PASSWORD_RECOVERY:${code}`).digest('hex');
  }

  private async cleanupExpired():Promise<void> {
    const now=new Date();
    await this.dataSource.transaction(async(manager:EntityManager)=>{
      await manager.query(`UPDATE password_recovery_links SET status='EXPIRED', terminal_at=COALESCE(terminal_at,expires_at)
        WHERE status='ACTIVE' AND expires_at<=? LIMIT 250`,[now]);
      await manager.query(`DELETE FROM password_recovery_links WHERE status<>'ACTIVE' AND cleanup_eligible_at<=?
        ORDER BY cleanup_eligible_at,id LIMIT 250`,[now]);
    });
  }

  private isAuthError(error:unknown):boolean {
    if(typeof error!=='object'||error===null||!('getStatus'in error))return false;
    return typeof error.getStatus==='function';
  }
}
