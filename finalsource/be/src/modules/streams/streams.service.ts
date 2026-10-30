import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnprocessableEntityException, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { createHash, randomUUID } from 'node:crypto';
import { CommittedResponse } from '../../interceptors/response.interceptor';
import { date, integer, internalQuery, publicRow, safeMessage, str, uuidPattern, type DbRow } from '../sessions/session-data';
import { IdempotencyRecords, LiveStreams, MutationResponses, Participants, Sessions } from '../sessions/session.entities';
import type { SessionIdentity } from '../sessions/session-auth.guard';
import { StreamStartJobs } from './stream-job.entity';
import { StreamCommandDto } from './stream.dto';
import { ProviderObserver } from './provider-observer';
const streamFields = ['sessionId','status','version','startedAt','endedAt'] as const;
const sessionFields = ['kind','status','version','hostParticipantId','spotlightedParticipantId','endedAt'] as const;
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
function next(row: DbRow): number { const v = integer(row, 'version') + 1; if (v > 2147483647) throw new ServiceUnavailableException(safeMessage); return v; }
@Injectable()
export class StreamsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('StreamSecurity');
  private timer?: ReturnType<typeof setTimeout>;
  private stopped = false;
  private readonly limits = new Map<string, { at: number; calls: number }>();
  constructor(private readonly database: DataSource, private readonly observer: ProviderObserver) {}
  onModuleInit() { this.schedule(); }
  onModuleDestroy() { this.stopped = true; clearTimeout(this.timer); }
  private schedule() { if (!this.stopped) this.timer = setTimeout(() => { void this.work().finally(() => this.schedule()); }, 1000); }
  async start(id: string, key: string | undefined, body: StreamCommandDto, identity: SessionIdentity | undefined): Promise<CommittedResponse<DbRow>> {
    if (!uuidPattern.test(id) || !key?.trim()) throw new BadRequestException(safeMessage);
    if (!identity || identity.sessionId !== id) throw new ForbiddenException(safeMessage);
    const nowMs = Date.now(); for (const [k,v] of this.limits) if (nowMs-v.at>60000) this.limits.delete(k);
    const rateKey = hash(identity.principalId+':'+id); const limit = this.limits.get(rateKey) ?? { at: nowMs, calls: 0 };
    if (++limit.calls > 10 || (!this.limits.has(rateKey) && this.limits.size>=10000)) { this.logger.warn({event:'stream_rate_limit'}); throw new ServiceUnavailableException(safeMessage); }
    this.limits.set(rateKey, limit);
    const payloadHash = hash(JSON.stringify({ body: { action: body.action, expectedVersion: body.expectedVersion }, method:'POST', path:`/api/v1/sessions/${id}/live-stream/commands` }));
    for (let attempt=0; attempt<3; attempt++) {
      try { return await this.database.transaction('SERIALIZABLE', async (m) => {
        const session = await internalQuery(m,Sessions).where('r.id=:id',{id}).setLock('pessimistic_write').getOne(); if (!session) throw new NotFoundException(safeMessage);
        const member = await internalQuery(m,Participants).where('r.sessionId=:sessionId AND r.principalId=:principalId AND r.status=:status',{...identity,status:'JOINED'}).getOne();
        if (!member || str(member,'role')!=='HOST') { this.logger.warn({event:'stream_host_rejected'}); throw new ForbiddenException(safeMessage); }
        const keyHash=Buffer.from(hash(key),'hex'); const previous=await internalQuery(m,IdempotencyRecords).where('r.principalId=:principalId AND r.sessionId=:sessionId AND r.operation=:operation AND r.idempotencyKeyHash=:keyHash',{...identity,operation:'stream.start',keyHash}).getOne(); const now=new Date();
        if (previous && str(previous,'idempotencyKey')!==key) throw new ConflictException(safeMessage);
        if (previous && date(previous,'expiresAt').getTime()>now.getTime()) {
          if(str(previous,'payloadHash')!==payloadHash) {this.logger.warn({event:'stream_replay_conflict'});throw new ConflictException(safeMessage);}
          const stored=await internalQuery(m,MutationResponses).where('r.id=:id',{id:str(previous,'responseReference')}).getOne();
          const envelope: unknown=stored?.responseBody;
          if(!stored || !envelope || typeof envelope!=='object' || !('success' in envelope) || envelope.success!==true || !('message' in envelope) || typeof envelope.message!=='string' || !('data' in envelope) || !envelope.data || typeof envelope.data!=='object' || Array.isArray(envelope.data)) throw new ServiceUnavailableException(safeMessage);
          return new CommittedResponse(200,{success:true,message:envelope.message,data:Object.fromEntries(Object.entries(envelope.data))});
        }
        if(body.action!=='START' || str(session,'kind')!=='LIVE_STREAM' || str(session,'status')!=='LIVE') throw new UnprocessableEntityException(safeMessage);
        const stream=await internalQuery(m,LiveStreams).where('r.sessionId=:id',{id}).setLock('pessimistic_write').getOne();if(!stream)throw new NotFoundException(safeMessage);
        if(integer(stream,'version')!==body.expectedVersion)throw new ConflictException(safeMessage);
        if(str(stream,'status')!=='READY')throw new UnprocessableEntityException(safeMessage);
        if(previous) { await m.getRepository(IdempotencyRecords).delete(str(previous,'id')); if(await m.getRepository(IdempotencyRecords).countBy({responseReference:str(previous,'responseReference')})===0)await m.getRepository(MutationResponses).delete(str(previous,'responseReference')); }
        const sv=next(stream);Object.assign(stream,{version:sv,status:'STARTING',endedAt:null});Object.assign(session,{version:next(session)});
        await m.getRepository(LiveStreams).update(str(stream,'id'),{version:sv,status:'STARTING',endedAt:null});await m.getRepository(Sessions).update(id,{version:session.version});
        await m.getRepository(StreamStartJobs).insert({id:randomUUID(),liveStreamId:str(stream,'id'),startingVersion:sv,status:'PENDING',deadlineAt:new Date(now.getTime()+30000),nextAttemptAt:now,createdAt:now,updatedAt:now,completedAt:null});
        const envelope={success:true as const,message:'Request completed.',data:{stream:publicRow(stream,streamFields,'streamId'),session:publicRow(session,sessionFields,'sessionId')}};const responseId=randomUUID();
        await m.getRepository(MutationResponses).insert({id:responseId,httpStatus:200,responseBody:envelope,createdAt:now});
        await m.getRepository(IdempotencyRecords).insert({id:randomUUID(),principalId:identity.principalId,sessionId:id,operation:'stream.start',idempotencyKey:key,idempotencyKeyHash:keyHash,payloadHash,responseReference:responseId,completedAt:now,expiresAt:new Date(now.getTime()+86400000)});
        return new CommittedResponse(200,envelope);
      }); } catch(error: unknown) {
        if(error instanceof QueryFailedError) {const d:unknown=error.driverError;const errno=d&&typeof d==='object'&&'errno'in d?d.errno:0;if([1213,1205].includes(Number(errno)) && attempt<2)continue;this.logger.warn({event:'stream_transaction_rejected'});throw new ServiceUnavailableException(safeMessage);}
        if(error instanceof HttpException)throw error;throw new ServiceUnavailableException(safeMessage);
      }
    }
    throw new ServiceUnavailableException(safeMessage);
  }
  private async work(): Promise<void> {
    try {
      const jobs=await internalQuery(this.database.manager,StreamStartJobs).where('r.status=:status AND r.nextAttemptAt <= :now',{status:'PENDING',now:new Date()}).orderBy('r.nextAttemptAt','ASC').take(10).getMany();
      for(const job of jobs) {
        if(this.stopped)break;
        const stream=await internalQuery(this.database.manager,LiveStreams).where('r.id=:id',{id:str(job,'liveStreamId')}).getOne();if(!stream)continue;
        const sessionId=str(stream,'sessionId'),version=integer(job,'startingVersion');let success=false;
        try { const one=await this.observer.observe(str(job,'id'),sessionId,str(stream,'id'),version);if(one.available && one.inboundBytes>0) {await new Promise<void>((r)=>setTimeout(r,200));const two=await this.observer.observe(str(job,'id'),sessionId,str(stream,'id'),version);success=two.available&&two.inboundBytes>one.inboundBytes;} } catch { this.logger.warn({event:'provider_observation_unavailable'}); }
        const expired=Date.now()>=date(job,'deadlineAt').getTime();
        await this.database.transaction('SERIALIZABLE',async(m)=>{
          const session=await internalQuery(m,Sessions).where('r.id=:id',{id:sessionId}).setLock('pessimistic_write').getOne();
          const current=await internalQuery(m,LiveStreams).where('r.id=:id',{id:str(stream,'id')}).setLock('pessimistic_write').getOne();
          const fresh=await internalQuery(m,StreamStartJobs).where('r.id=:id',{id:str(job,'id')}).setLock('pessimistic_write').getOne();if(!fresh || str(fresh,'status')!=='PENDING')return;
          const now=new Date();
          if(!session || !current || str(session,'status')!=='LIVE' || str(current,'status')!=='STARTING' || integer(current,'version')!==version) {await m.getRepository(StreamStartJobs).update(str(job,'id'),{status:'STALE',completedAt:now,updatedAt:now});return;}
          if(success || expired) {
            await m.getRepository(LiveStreams).update(str(stream,'id'),{status:success?'LIVE':'READY',version:next(current),...(success?{startedAt:now}:{})});await m.getRepository(Sessions).update(sessionId,{version:next(session)});
            await m.getRepository(StreamStartJobs).update(str(job,'id'),{status:success?'LIVE':'FAILED',completedAt:now,updatedAt:now});this.logger.log({event:'stream_provider_completion',outcome:success?'live':'failed'});
          } else await m.getRepository(StreamStartJobs).update(str(job,'id'),{nextAttemptAt:new Date(now.getTime()+1000),updatedAt:now});
        });
      }
    } catch { this.logger.warn({event:'stream_worker_unavailable'}); }
  }
}
