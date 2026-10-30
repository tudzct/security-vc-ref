import { Body, Controller, Get, Headers, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JoinDto, StateQueryDto } from './join.dto';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { SessionsService } from './sessions.service';
import { ParticipantsQueryDto } from './participants.dto';

@ApiTags('sessions') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId')
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}
  @Get('participants') @ApiOperation({ summary: 'Read a live keyset page of public joined session participants' })
  @ApiResponse({ status: 200, description: 'Public participant items and nullable nextCursor in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid page input or cursor' })
  @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' })
  @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  participants(@Param('sessionId') id: string, @Query() query: ParticipantsQueryDto, @Req() request: SessionRequest) {
    return this.sessions.participants(id, query.pageSize, query.cursor, request.sessionIdentity);
  }
  @Post('participants') @ApiOperation({ summary: 'Join an existing provisioned session' })
  @ApiHeader({ name: 'Idempotency-Key', required: true }) @ApiCreatedResponse({ description: 'Participant, session, stream, media and view in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' }) @ApiResponse({ status: 503, description: 'Service unavailable' })
  join(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined, @Body() body: JoinDto, @Req() request: SessionRequest) {
    return this.sessions.join(id, key, body, request.sessionIdentity);
  }
  @Get('state') @ApiOperation({ summary: 'Read an authorized consistent session snapshot' })
  @ApiResponse({ status: 200, description: 'Session, caller, resources and bounded reaction page in the global success envelope' })
  state(@Param('sessionId') id: string, @Query() query: StateQueryDto, @Req() request: SessionRequest) {
    return this.sessions.state(id, query.reactionCursor, request.sessionIdentity);
  }
}
