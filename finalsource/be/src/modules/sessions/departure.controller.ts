import { BadRequestException, Body, Controller, Headers, HttpCode, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { DepartureCommandDto } from './departure.dto';
import { DepartureService } from './departure.service';
import { safeMessage } from './session-data';
@ApiTags('departures') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/departure-commands')
export class DepartureController {
  constructor(private readonly departure: DepartureService) {}
  @Post() @HttpCode(200) @ApiOperation({ summary: 'Leave a session or end it for everyone as HOST' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiResponse({ status: 200, description: 'Departure, session and LEFT participant in the success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  leave(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined,
    @Body() body: DepartureCommandDto, @Query() query: Record<string, unknown>, @Req() request: SessionRequest) {
    if (!request.is('application/json') || !body || Array.isArray(body) || Object.keys(query).length) throw new BadRequestException(safeMessage);
    return this.departure.leave(id, key, body, request.sessionIdentity);
  }
}
