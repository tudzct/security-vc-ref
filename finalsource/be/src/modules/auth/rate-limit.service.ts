import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { DataSource } from 'typeorm';
import { RateLimitEvent } from './auth.entities';
type Limit={scope:string;subject:string;max:number;windowMs:number};
@Injectable()
export class RateLimitService{
 constructor(private readonly db:DataSource){}
 private key(value:string){return createHmac('sha256',process.env.LOOKUP_HMAC_SECRET??'').update(value).digest()}
 async admit(limits:Limit[],message='Too many requests. Please try again later.'){const now=new Date();try{await this.db.transaction('SERIALIZABLE',async manager=>{const repo=manager.getRepository(RateLimitEvent);let retry=0;for(const l of limits){const subjectHash=this.key(l.subject),since=new Date(now.getTime()-l.windowMs);const events=await repo.createQueryBuilder('e').setLock('pessimistic_write').where('e.scope=:scope AND e.subject_hash=:subjectHash AND e.occurred_at>:since',{scope:l.scope,subjectHash,since}).orderBy('e.occurred_at','ASC').getMany();if(events.length>=l.max)retry=Math.max(retry,Math.ceil((events[events.length-l.max].occurredAt.getTime()+l.windowMs-now.getTime())/1000));}if(retry>0)throw new HttpException({code:'RATE_LIMIT_EXCEEDED',message,retryAfterSeconds:retry},HttpStatus.TOO_MANY_REQUESTS);for(const l of limits)await repo.save(repo.create({scope:l.scope,subjectHash:this.key(l.subject),occurredAt:now,expiresAt:new Date(now.getTime()+l.windowMs)}));});}catch(error){if(error instanceof HttpException)throw error;throw new HttpException({code:'INTERNAL_ERROR',message:'Unable to complete your request. Please try again later.'},500)}}
}
