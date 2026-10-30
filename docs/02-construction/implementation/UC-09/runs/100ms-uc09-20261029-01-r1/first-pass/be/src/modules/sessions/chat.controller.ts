import { BadRequestException, Body, Controller, Get, Headers, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ChatBodyPipe, ChatPageDto } from './chat.dto';
import { ChatService } from './chat.service';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { safeMessage } from './session-data';

@ApiTags('chat') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/chat/messages')
export class ChatController {
  constructor(private readonly chat: ChatService) {}
  @Post() @ApiOperation({ summary: 'Create a session message atomically with an immutable command receipt' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiBody({ schema: { type: 'string', description: 'Raw JSON string; trimmed message is 1..1000 characters.' } })
  @ApiResponse({ status: 201, description: 'Created Message in data.message of the success envelope' })
  @ApiResponse({ status: 400, description: 'Malformed request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Changed command payload' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  create(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined, @Body(new ChatBodyPipe()) body: string, @Req() request: SessionRequest) {
    if (Object.keys(request.query).length || request.rawHeaders.filter((_value, index) => index % 2 === 0 && request.rawHeaders[index].toLowerCase() === 'idempotency-key').length !== 1) throw new BadRequestException(safeMessage);
    return this.chat.create(id, key, body, request.sessionIdentity);
  }
  @Get() @ApiOperation({ summary: 'Read ascending messages with a non-null high-water polling cursor' })
  @ApiResponse({ status: 200, description: 'Message[] data.items and non-null string data.nextCursor in the success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid page input or cursor' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  list(@Param('sessionId') id: string, @Query() query: ChatPageDto, @Req() request: SessionRequest) {
    if (request.body !== undefined) throw new BadRequestException(safeMessage);
    return this.chat.list(id, query, request.sessionIdentity);
  }
}
