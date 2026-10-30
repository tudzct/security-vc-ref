import { BadRequestException, Body, Controller, Headers, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PreferencePatchDto } from './preferences.dto';
import { PreferencesService } from './preferences.service';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { safeMessage } from './session-data';

@ApiTags('preferences') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/participants/:participantId/preferences')
export class PreferencesController {
  constructor(private readonly preferences: PreferencesService) {}
  @Patch() @ApiOperation({ summary: 'Atomically update the caller’s existing media and view preferences' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiResponse({ status: 200, description: 'Media, view and committed sessionVersion in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  update(@Param('sessionId') sessionId: string, @Param('participantId') participantId: string,
    @Headers('idempotency-key') key: string | undefined, @Body() patch: PreferencePatchDto,
    @Query() query: Record<string, unknown>, @Req() request: SessionRequest) {
    if (!request.is('application/json') || !patch || Array.isArray(patch) || Object.keys(query).length) throw new BadRequestException(safeMessage);
    return this.preferences.update(sessionId, participantId, key, patch, request.sessionIdentity);
  }
}
