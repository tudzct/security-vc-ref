import { ContentService } from '../content/content.service';
import { Body, Controller, ForbiddenException, HttpCode, Logger, Post } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { readFileSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import { internalQuery, integer, safeMessage, str, uuidPattern } from '../sessions/session-data';
import { LiveStreams, Participants, Recordings, Sessions } from '../sessions/session.entities';
import { StreamStartJobs } from './stream-job.entity';
import { MediaAuthDto } from './stream.dto';
@Controller('internal/media/auth')
export class MediaAuthController {
  private readonly logger=new Logger('MediaSecurity');
  constructor(private readonly jwt:JwtService,private readonly config:ConfigService,private readonly db:DataSource,private readonly content:ContentService) {}
  @Post() @HttpCode(200)
  async auth(@Body() body:MediaAuthDto) {
    try {
      const token=body.token || body.password || '';
      if(body.action==='api') {const wanted=readFileSync('/run/keys/provider-control.token','utf8').trim();const a=Buffer.from(token),b=Buffer.from(wanted);if(a.length!==b.length||!timingSafeEqual(a,b))throw new Error('denied');this.logger.log({event:'provider_control_authentication',outcome:'accepted',scheme:'opaque_service_token'});return {};}
      if(!['publish','read'].includes(body.action) || body.query)throw new Error('denied');
      if(body.path.includes('/shares/')) {
        const claims:unknown=await this.jwt.verifyAsync(token,{secret:this.config.getOrThrow<string>('JWT_SECRET'),algorithms:['HS256']});
        if(!claims||typeof claims!=='object'||!('sub' in claims)||typeof claims.sub!=='string'||!uuidPattern.test(claims.sub)||!('sessionId' in claims)||typeof claims.sessionId!=='string'||!uuidPattern.test(claims.sessionId)||!('exp' in claims)||typeof claims.exp!=='number'||claims.exp*1000<=Date.now())throw new Error('denied');
        await this.content.media({principalId:claims.sub,sessionId:claims.sessionId},body.path,body.action==='publish');
        this.logger.log({event:'content_media_authentication',action:body.action,outcome:'accepted'});return {};
      }
      if(body.path.includes('/recordings/')) {
        const parts=/^sessions\/([0-9a-f-]{36})\/recordings\/([0-9a-f-]{36})$/.exec(body.path);
        if(!parts||!uuidPattern.test(parts[1])||!uuidPattern.test(parts[2])||body.action!=='publish')throw new Error('denied');
        const claims:unknown=await this.jwt.verifyAsync(token,{secret:this.config.getOrThrow<string>('JWT_SECRET'),algorithms:['HS256']});
        if(!claims||typeof claims!=='object'||!('sub' in claims)||typeof claims.sub!=='string'||!uuidPattern.test(claims.sub)||!('sessionId' in claims)||claims.sessionId!==parts[1]||!('exp' in claims)||typeof claims.exp!=='number'||claims.exp*1000<=Date.now())throw new Error('denied');
        const member=await internalQuery(this.db.manager,Participants).where('r.sessionId=:sid AND r.principalId=:pid AND r.status=:status',{sid:parts[1],pid:claims.sub,status:'JOINED'}).getOne();
        const row=await internalQuery(this.db.manager,Recordings).where('r.id=:rid AND r.sessionId=:sid',{rid:parts[2],sid:parts[1]}).getOne();
        const session=await internalQuery(this.db.manager,Sessions).where('r.id=:sid',{sid:parts[1]}).getOne();
        if(!member||str(member,'role')!=='HOST'||!row||str(row,'startedByParticipantId')!==str(member,'id')||!['STARTING','RECORDING'].includes(str(row,'status'))||!session||str(session,'status')!=='LIVE')throw new Error('denied');
        this.logger.log({event:'recording_media_authentication',outcome:'accepted'});return {};
      }
      const parts=/^sessions\/([0-9a-f-]{36})\/starts\/([1-9][0-9]*)$/.exec(body.path);if(!parts||!uuidPattern.test(parts[1]))throw new Error('denied');
      const claims:unknown=await this.jwt.verifyAsync(token,{secret:this.config.getOrThrow<string>('JWT_SECRET'),algorithms:['HS256']});
      if(!claims||typeof claims!=='object'||!('sub'in claims)||typeof claims.sub!=='string'||!uuidPattern.test(claims.sub)||!('sessionId'in claims)||claims.sessionId!==parts[1]||!('exp'in claims)||typeof claims.exp!=='number'||claims.exp*1000<=Date.now())throw new Error('denied');
      const member=await internalQuery(this.db.manager,Participants).where('r.sessionId=:sid AND r.principalId=:pid AND r.status=:status',{sid:parts[1],pid:claims.sub,status:'JOINED'}).getOne();
      const stream=await internalQuery(this.db.manager,LiveStreams).where('r.sessionId=:sid',{sid:parts[1]}).getOne();if(!member||!stream)throw new Error('denied');
      const session=await internalQuery(this.db.manager,Sessions).where('r.id=:sid',{sid:parts[1]}).getOne();if(!session||str(session,'kind')!=='LIVE_STREAM'||str(session,'status')!=='LIVE')throw new Error('denied');
      const job=await internalQuery(this.db.manager,StreamStartJobs).where('r.liveStreamId=:stream AND r.startingVersion=:version',{stream:str(stream,'id'),version:Number(parts[2])}).getOne();if(!job)throw new Error('denied');
      if(body.action==='publish' ? str(member,'role')!=='HOST'||!['STARTING','LIVE'].includes(str(stream,'status'))||!['PENDING','LIVE'].includes(str(job,'status'))||integer(stream,'version')!==(str(stream,'status')==='STARTING'?Number(parts[2]):Number(parts[2])+1) : str(stream,'status')!=='LIVE'||str(job,'status')!=='LIVE'||integer(stream,'version')!==Number(parts[2])+1)throw new Error('denied');
      this.logger.log({event:'media_authentication',action:body.action,outcome:'accepted'});return {};
    }catch{this.logger.warn({event:'media_authentication',outcome:'rejected'});throw new ForbiddenException(safeMessage);}
  }
}
