import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PendingRegistration } from './auth.entities';

@Injectable()
export class PendingRegistrationCleanupService implements OnModuleInit,OnModuleDestroy{
  private readonly logger=new Logger(PendingRegistrationCleanupService.name);
  private timer?:NodeJS.Timeout;
  constructor(private readonly db:DataSource){}
  async onModuleInit(){await this.cleanup();this.timer=setInterval(()=>{void this.cleanup();},3_600_000);this.timer.unref();}
  onModuleDestroy(){if(this.timer)clearInterval(this.timer);}
  private async cleanup(){
    try{const now=new Date();await this.db.transaction(async manager=>{const repo=manager.getRepository(PendingRegistration);await repo.createQueryBuilder().update().set({state:'INVALIDATED',invalidationReason:'EXPIRED',invalidatedAt:now,email:null,fullName:null,passwordHash:null,verificationCodeHash:null,termsAcceptedAt:null}).where('state IN (:...states)',{states:['PENDING','PENDING_DELIVERY']}).andWhere('expires_at <= :now',{now}).execute();await repo.createQueryBuilder().delete().where('state IN (:...states)',{states:['CONSUMED','INVALIDATED']}).andWhere('cleanup_eligible_at <= :now',{now}).execute();});}
    catch{this.logger.error({event:'pending_registration_cleanup',outcome:'failure'});}
  }
}
