import { StopMessageService } from './stop-message.service';
import { Body, Controller, Headers, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from '../sessions/session-auth.guard';
import { StreamCommandDto } from './stream.dto';
import { StreamStopsService } from './stream-stops.service';
import { StreamsService } from './streams.service';
@Controller('v1/sessions/:sessionId/live-stream/commands')
@ApiTags('live-stream') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
export class StreamsController {
  constructor(private readonly streams: StreamsService, private readonly stops: StreamStopsService, private readonly messages: StopMessageService) {}
  @Post() @HttpCode(200) @ApiHeader({name:'Idempotency-Key',required:true})
  @ApiHeader({name:'X-Message-Signature',required:false,description:'Required for STOP: Ed25519 proof bound to token cnf.jwk and canonical command.'})
  @ApiHeader({name:'X-Message-Timestamp',required:false,description:'Required for STOP: decimal epoch milliseconds within 30 seconds.'})
  @ApiResponse({status:200,description:'Committed stream and session representation'})
  start(@Param('sessionId') id:string,@Headers('idempotency-key') key:string|undefined,@Body() dto:StreamCommandDto,@Headers('x-message-signature') signature:string|undefined,@Headers('x-message-timestamp') timestamp:string|undefined,@Req() req:SessionRequest) {if (dto.action === 'STOP') {this.messages.verify(id,key,dto,req.sessionIdentity,signature,timestamp);return this.stops.stop(id,key,dto,req.sessionIdentity);}return this.streams.start(id,key,dto,req.sessionIdentity);}
}
