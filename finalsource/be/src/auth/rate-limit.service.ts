import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { createHmac } from 'node:crypto';
import { authError } from './auth-error';
import { RateLimitEvent } from './entities/rate-limit-event.entity';

type Scope = { type: 'IP' | 'EMAIL' | 'REGISTRATION' | 'CUSTOMER'; value: string; maximum: number; windowSeconds: number };
type ActionGroup = 'REGISTER_OR_RESEND' | 'VERIFY' | 'RECOVERY_REQUEST' | 'RECOVERY_RESET' | 'PASSWORD_CHANGE';
@Injectable()
export class RateLimitService {
  private readonly key: string;
  private readonly logger = new Logger(RateLimitService.name);
  constructor(private readonly dataSource: DataSource, config: ConfigService) { this.key = config.getOrThrow<string>('app.limiterHmacSecret'); }
  async reserveLoginAttempts(email:string,ip:string):Promise<string[]> {
    const now=new Date(),windowSeconds=900;
    const scopes:Scope[]=[
      {type:'EMAIL',value:'LOGIN|'+email+'|'+ip,maximum:5,windowSeconds},
      {type:'IP',value:ip,maximum:30,windowSeconds},
    ];
    try {
      return await this.dataSource.transaction(async(manager)=>{
        const hashes=scopes.map((scope)=>({...scope,hash:createHmac('sha256',this.key).update(scope.type+':'+scope.value).digest('hex')})).sort((a,b)=>(a.type+':'+a.hash).localeCompare(b.type+':'+b.hash));
        for(const item of hashes)await manager.query('INSERT INTO rate_limit_scopes (scope_type,key_hash) VALUES (?,?) ON DUPLICATE KEY UPDATE updated_at=updated_at',[item.type,item.hash]);
        const rows:Array<{id:string;scope_type:string;key_hash:string}>=[];
        for(const item of hashes){const found=await manager.query('SELECT id,scope_type,key_hash FROM rate_limit_scopes WHERE scope_type=? AND key_hash=? FOR UPDATE',[item.type,item.hash]);rows.push(found[0]);}
        const exceeded:number[]=[];
        for(let index=0;index<hashes.length;index++){
          const item=hashes[index],row=rows[index],since=new Date(now.getTime()-windowSeconds*1000);
          const events:Array<{amount:string;oldest:Date}>=await manager.query("SELECT COUNT(*) AS amount, MIN(occurred_at) AS oldest FROM rate_limit_events WHERE rate_limit_scope_id=? AND action_group='LOGIN' AND occurred_at>?",[row.id,since]);
          if(Number(events[0]?.amount??0)>=item.maximum){const oldest=events[0]?.oldest?new Date(events[0].oldest).getTime():now.getTime();exceeded.push(Math.max(1,Math.ceil((oldest+windowSeconds*1000-now.getTime())/1000)));}
        }
        if(exceeded.length)throw authError(429,'RATE_LIMIT_EXCEEDED','Too many sign-in attempts. Please try again later.',{retryAfterSeconds:Math.max(...exceeded)});
        const reservationIds:string[]=[];
        for(const row of rows){
          const inserted=await manager.query('INSERT INTO rate_limit_events (rate_limit_scope_id,action_group,occurred_at,expires_at) VALUES (?,?,?,?)',[row.id,'LOGIN',now,new Date(now.getTime()+windowSeconds*1000)]) as {insertId?:string|number};
          const id=inserted.insertId;
          if(id===undefined||id===null)throw new Error('login limiter reservation did not return an identifier');
          reservationIds.push(String(id));
        }
        return reservationIds;
      });
    }catch(error){
      if(typeof error==='object'&&error!==null&&'getStatus'in error&&typeof (error as {getStatus:unknown}).getStatus==='function'){
        const status=(error as {getStatus:()=>number}).getStatus();
        if(status===429)throw error;
      }
      this.logger.error(JSON.stringify({event:'auth.rate_limit',action:'LOGIN',outcome:'unavailable'}));
      throw authError(503,'AUTH_SERVICE_UNAVAILABLE','Sign-in is temporarily unavailable. Please try again later.');
    }
  }
  async releaseLoginReservations(ids:string[]):Promise<void>{
    if(!ids.length)return;
    try{await this.dataSource.getRepository(RateLimitEvent).delete(ids);}
    catch{this.logger.error(JSON.stringify({event:'auth.rate_limit',action:'LOGIN',outcome:'reservation_release_failed'}));throw authError(503,'AUTH_SERVICE_UNAVAILABLE','Sign-in is temporarily unavailable. Please try again later.');}
  }
  async admit(action: ActionGroup, scopes: Scope[]): Promise<void> {
    if (!scopes.length) return;
    const now = new Date();
    try {
      await this.dataSource.transaction(async (manager) => {
        const hashes = scopes.map((s) => ({ ...s, hash: createHmac('sha256', this.key).update(`${s.type}:${s.value}`).digest('hex') })).sort((a,b) => `${a.type}:${a.hash}`.localeCompare(`${b.type}:${b.hash}`));
        for (const item of hashes) await manager.query('INSERT INTO rate_limit_scopes (scope_type,key_hash) VALUES (?,?) ON DUPLICATE KEY UPDATE updated_at=updated_at', [item.type, item.hash]);
        const rows: Array<{ id: string; scope_type: string; key_hash: string }> = [];
        for (const item of hashes) {
          const found = await manager.query('SELECT id,scope_type,key_hash FROM rate_limit_scopes WHERE scope_type=? AND key_hash=? FOR UPDATE', [item.type, item.hash]);
          rows.push(found[0]);
        }
        const exceeded: number[] = [];
        for (let i=0;i<hashes.length;i++) {
          const item=hashes[i], row=rows[i];
          const since=new Date(now.getTime()-item.windowSeconds*1000);
          const events: Array<{ amount: string; oldest: Date }> = await manager.query('SELECT COUNT(*) AS amount, MIN(occurred_at) AS oldest FROM rate_limit_events WHERE rate_limit_scope_id=? AND action_group=? AND occurred_at>?', [row.id,action,since]);
          if (Number(events[0]?.amount ?? 0)>=item.maximum) exceeded.push(Math.max(1, Math.ceil((new Date(events[0].oldest).getTime()+item.windowSeconds*1000-now.getTime())/1000)));
        }
        if (exceeded.length) {
          const message = action==='PASSWORD_CHANGE'?'Too many password-change attempts. Please try again later.':action.startsWith('RECOVERY_') ? 'Too many recovery attempts. Please try again later.' : 'Too many requests. Please try again later.';
          const code=action==='PASSWORD_CHANGE'?'PASSWORD_CHANGE_RATE_LIMITED':'RATE_LIMIT_EXCEEDED';
          throw authError(429,code,message,{retryAfterSeconds:Math.max(...exceeded)});
        }
        for (let i=0;i<hashes.length;i++) {
          const item=hashes[i],row=rows[i];
          await manager.query('INSERT INTO rate_limit_events (rate_limit_scope_id,action_group,occurred_at,expires_at) VALUES (?,?,?,?)',[row.id,action,now,new Date(now.getTime()+item.windowSeconds*1000)]);
          await manager.query('DELETE FROM rate_limit_events WHERE rate_limit_scope_id=? AND expires_at<=?', [row.id,now]);
        }
      });
      this.logger.log(JSON.stringify({event:'auth.rate_limit',action,outcome:'admitted'}));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'getStatus' in error && typeof (error as {getStatus: unknown}).getStatus === 'function') {
        this.logger.warn(JSON.stringify({event:'auth.rate_limit',action,outcome:'rejected',status:429}));
        throw error;
      }
      this.logger.error(JSON.stringify({event:'auth.rate_limit',action,outcome:'unavailable'}));
      if(action==='PASSWORD_CHANGE')throw authError(503,'PASSWORD_CHANGE_UNAVAILABLE','Password change is temporarily unavailable. Please try again later.');
      if(action.startsWith('RECOVERY_'))throw authError(503,'RECOVERY_SERVICE_UNAVAILABLE','Password recovery is temporarily unavailable. Please try again later.');
      throw authError(500,'INTERNAL_ERROR','Unable to complete your request. Please try again later.');
    }
  }
  async makeScopes(action: ActionGroup, ip: string, body: unknown, emailForResend?: string | null, customerId?: string): Promise<Scope[]> {
    const items: Scope[]=[];
    if (action==='PASSWORD_CHANGE') {
      if(!customerId)throw authError(401,'UNAUTHENTICATED','You must sign in to continue.');
      items.push({type:'IP',value:`PASSWORD_CHANGE|${ip}`,maximum:30,windowSeconds:900});
      items.push({type:'CUSTOMER',value:`PASSWORD_CHANGE|${customerId}`,maximum:5,windowSeconds:900});
    } else if (action==='RECOVERY_REQUEST') {
      items.push({type:'IP',value:`RECOVERY_REQUEST|${ip}`,maximum:30,windowSeconds:900});
      const email = typeof body==='object' && body!==null && 'email' in body && typeof body.email==='string' ? body.email.trim().toLowerCase() : null;
      if (email && email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) items.push({type:'EMAIL',value:`RECOVERY_REQUEST|${email}|${ip}`,maximum:5,windowSeconds:900});
    } else if (action==='RECOVERY_RESET') {
      items.push({type:'IP',value:`RECOVERY_RESET|${ip}`,maximum:30,windowSeconds:900});
      const code = typeof body==='object' && body!==null && 'recoveryCode' in body && typeof body.recoveryCode==='string' ? body.recoveryCode : null;
      // The approved schema's REGISTRATION scope is the existing opaque identifier namespace; the prefix separates recovery-code keys.
      if (code && code.length<=256) items.push({type:'REGISTRATION',value:`RECOVERY_RESET|${code}`,maximum:10,windowSeconds:900});
    } else if (action==='REGISTER_OR_RESEND') {
      items.push({type:'IP',value:ip,maximum:10,windowSeconds:900});
      const email = typeof body==='object' && body!==null && 'email' in body && typeof (body as {email:unknown}).email==='string' ? (body as {email:string}).email.trim().toLowerCase() : emailForResend;
      if (email && email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) items.push({type:'EMAIL',value:email,maximum:3,windowSeconds:900});
    } else {
      items.push({type:'IP',value:ip,maximum:30,windowSeconds:60});
      const registrationId=typeof body==='object'&&body!==null&&'registrationId' in body&&(body as {registrationId:unknown}).registrationId;
      if (typeof registrationId==='string'&&/^[0-9a-f-]{36}$/i.test(registrationId)) items.push({type:'REGISTRATION',value:registrationId,maximum:5,windowSeconds:60});
    }
    return items;
  }
}
