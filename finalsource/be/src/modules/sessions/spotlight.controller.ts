import { BadRequestException, Body, Controller, Headers, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { SpotlightCommandDto } from './spotlight.dto';
import { SpotlightService } from './spotlight.service';
import { safeMessage } from './session-data';

@ApiTags('spotlight') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/spotlight')
export class SpotlightController {
  constructor(private readonly spotlight: SpotlightService) {}

  @Patch() @ApiOperation({ summary: 'Set or clear shared spotlight without changing personal preferences' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiResponse({ status: 200, description: 'Acknowledged session in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  update(@Param('sessionId') sessionId: string, @Headers('idempotency-key') key: string | undefined,
    @Body() command: SpotlightCommandDto, @Query() query: Record<string, unknown>, @Req() request: SessionRequest) {
    if (!request.is('application/json') || !command || Array.isArray(command) || Object.keys(query).length) throw new BadRequestException(safeMessage);
    return this.spotlight.update(sessionId, key, command, request.sessionIdentity);
  }
}
