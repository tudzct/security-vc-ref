import { Injectable, Logger, type OnModuleInit, type OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { request } from 'node:https';
import { readFileSync } from 'node:fs';
import { randomBytes, sign, verify } from 'node:crypto';
import { approvedTlsOptions } from '../../config/tls-policy';
import { date, integer, internalQuery, str } from './session-data';
import { Recordings, Sessions } from './session.entities';
@Injectable()
export class RecordingWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setTimeout>;
  private stopped=false;
  private readonly logger=new Logger('RecordingProvider');
  constructor(private readonly db:DataSource) {}
  onModuleInit(){this.schedule();}
  onModuleDestroy(){this.stopped=true;clearTimeout(this.timer);}
  private schedule(){if(!this.stopped)this.timer=setTimeout(()=>{void this.work().finally(()=>this.schedule());},1000);}
  private async observe(sessionId:string,resourceId:string,expectedVersion:number):Promise<{status:string;bytes:number}> {
    const body={sessionId,resourceId,expectedVersion,nonce:randomBytes(32).toString('hex'),at:Date.now()};const bytes=Buffer.from(JSON.stringify(body));
    return new Promise((resolve,reject)=>{
      const req=request('https://provider-adapter:9443/recording',{...approvedTlsOptions,ca:readFileSync('/run/tls/ca.crt'),method:'POST',timeout:5000,headers:{'Content-Type':'application/json','Content-Length':bytes.length,'X-Signature':sign(null,bytes,readFileSync('/run/keys/backend-sign.key')).toString('base64')}},res=>{
        const chunks:Buffer[]=[];let size=0;res.on('data',(c:Buffer)=>{size+=c.length;if(size>8192)res.destroy(new Error('size'));else chunks.push(c);});res.on('error',reject);
        res.on('end',()=>{try{const wire=Buffer.concat(chunks);const signature=res.headers['x-signature'];if(res.statusCode!==200||typeof signature!=='string'||!verify(null,wire,readFileSync('/run/keys/adapter-sign.pub'),Buffer.from(signature,'base64')))throw new Error('authentication');const value:unknown=JSON.parse(wire.toString());if(!value||typeof value!=='object'||Object.entries(body).some(([k,v])=>Reflect.get(value,k)!==v)||typeof Reflect.get(value,'observedAt')!=='number'||Math.abs(Date.now()-Number(Reflect.get(value,'observedAt')))>5000)throw new Error('binding');const status:unknown=Reflect.get(value,'status'),count:unknown=Reflect.get(value,'bytes');if(typeof status!=='string'||!['STARTING','RECORDING','STOPPED','FAILED'].includes(status)||typeof count!=='number'||!Number.isSafeInteger(count)||count<0)throw new Error('schema');resolve({status,bytes:count});}catch(e:unknown){reject(e instanceof Error?e:new Error('Provider unavailable'));}});
      });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('timeout')));req.end(bytes);
    });
  }
  private async work():Promise<void>{
    try{
      const rows=await internalQuery(this.db.manager,Recordings).where('r.status IN (:...states)',{states:['STARTING','RECORDING']}).orderBy('r.createdAt','ASC').take(10).getMany();
      for(const row of rows){if(this.stopped)break;const sid=str(row,'sessionId'),id=str(row,'id'),version=integer(row,'version');let observed:{status:string;bytes:number};
        try{observed=await this.observe(sid,id,version);}catch{this.logger.warn({event:'recording_provider_unavailable'});observed={status:'STARTING',bytes:0};}
        const expired=Date.now()-date(row,'createdAt').getTime()>45000;
        await this.db.transaction('SERIALIZABLE',async m=>{
          const session=await internalQuery(m,Sessions).where('r.id=:id',{id:sid}).setLock('pessimistic_write').getOne();
          const current=await internalQuery(m,Recordings).where('r.id=:id',{id}).setLock('pessimistic_write').getOne();
          if(!session||!current||str(session,'status')!=='LIVE'||str(current,'status')!=='STARTING'||integer(current,'version')!==version)return;
          const success=observed.status==='RECORDING'&&observed.bytes>0;
          if(!success&&!expired&&observed.status!=='FAILED')return;
          if(version>=2147483647||integer(session,'version')>=2147483647)return;
          await m.getRepository(Recordings).update(id,{status:success?'RECORDING':'FAILED',version:version+1,...(success?{startedAt:new Date()}:{stoppedAt:new Date()})});await m.getRepository(Sessions).update(sid,{version:integer(session,'version')+1});
          this.logger.log({event:'recording_provider_completion',outcome:success?'recording':'failed'});
        });
      }
    }catch{this.logger.warn({event:'recording_worker_unavailable'});}
  }
}
