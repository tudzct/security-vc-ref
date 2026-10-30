import { BadRequestException, Body, Controller, Headers, Param, Post, HttpCode, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { RecordingCommandDto } from './recording.dto';
import { RecordingService } from './recording.service';
import { safeMessage } from './session-data';

@ApiTags('recording') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/recording/commands')
export class RecordingController {
  constructor(private readonly recording: RecordingService) {}

  @Post() @HttpCode(200) @ApiOperation({ summary: 'Start or stop session recording' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiResponse({ status: 200, description: 'Acknowledged session in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  update(@Param('sessionId') sessionId: string, @Headers('idempotency-key') key: string | undefined,
    @Body() command: RecordingCommandDto, @Query() query: Record<string, unknown>, @Req() request: SessionRequest) {
    if (!request.is('application/json') || !command || Array.isArray(command) || Object.keys(query).length) throw new BadRequestException(safeMessage);
    return this.recording.control(sessionId, key, command, request.sessionIdentity);
  }
}
