import { Body, Controller, Headers, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from '../sessions/session-auth.guard';
import { StreamCommandDto } from './stream.dto';
import { StreamsService } from './streams.service';
@Controller('v1/sessions/:sessionId/live-stream/commands')
@ApiTags('live-stream') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
export class StreamsController {
  constructor(private readonly streams: StreamsService) {}
  @Post() @HttpCode(200) @ApiHeader({name:'Idempotency-Key',required:true})
  @ApiResponse({status:200,description:'Committed stream and session representation'})
  start(@Param('sessionId') id:string,@Headers('idempotency-key') key:string|undefined,@Body() dto:StreamCommandDto,@Req() req:SessionRequest) {return this.streams.start(id,key,dto,req.sessionIdentity);}
}
