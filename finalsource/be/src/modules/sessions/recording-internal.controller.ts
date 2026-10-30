import { Controller, Get, Headers, Param, ForbiddenException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { readFileSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import { internalQuery, publicRow, safeMessage, str, uuidPattern } from './session-data';
import { Recordings, Sessions } from './session.entities';
@Controller('internal/recording')
export class RecordingInternalController {
  private readonly logger=new Logger('RecordingInternalSecurity');
  constructor(private readonly db:DataSource){}
  @Get('ended/:sessionId')
  async ended(@Param('sessionId') sid: string, @Headers('authorization') authorization?: string) {
    const supplied = Buffer.from(authorization ?? ''), wanted = Buffer.from('Bearer ' + readFileSync('/run/keys/provider-control.token', 'utf8').trim());
    if (supplied.length !== wanted.length || !timingSafeEqual(supplied, wanted) || !uuidPattern.test(sid)) { this.logger.warn({ event: 'session_end_internal_authentication', outcome: 'rejected', scheme: 'opaque_service_token' }); throw new ForbiddenException(safeMessage); }
    this.logger.log({ event: 'session_end_internal_authentication', outcome: 'accepted', scheme: 'opaque_service_token' });
    const session = await internalQuery(this.db.manager, Sessions).where('r.id = :sid AND r.status = :status', { sid, status: 'ENDED' }).getOne();
    if (!session) throw new ForbiddenException(safeMessage);
    return { session: publicRow(session, ['status', 'version'], 'sessionId') };
  }
  @Get(':sessionId/:recordingId')
  async state(@Param('sessionId') sid:string,@Param('recordingId') rid:string,@Headers('authorization') authorization?:string){
    const supplied=Buffer.from(authorization??''),wanted=Buffer.from('Bearer '+readFileSync('/run/keys/provider-control.token','utf8').trim());
    if(supplied.length!==wanted.length||!timingSafeEqual(supplied,wanted)||!uuidPattern.test(sid)||!uuidPattern.test(rid)){this.logger.warn({event:'recording_internal_authentication',outcome:'rejected'});throw new ForbiddenException(safeMessage);}
    this.logger.log({event:'recording_internal_authentication',outcome:'accepted',scheme:'opaque_service_token'});
    const row=await internalQuery(this.db.manager,Recordings).where('r.id=:rid AND r.sessionId=:sid',{rid,sid}).getOne();const session=await internalQuery(this.db.manager,Sessions).where('r.id=:sid',{sid}).getOne();
    if(!row||!session)throw new ForbiddenException(safeMessage);
    return {recording:publicRow(row,['status','version'],'recordingId'),live:str(session,'status')==='LIVE'};
  }
}
