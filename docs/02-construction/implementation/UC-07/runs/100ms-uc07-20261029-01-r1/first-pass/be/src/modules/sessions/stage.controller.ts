import { Body, Controller, Headers, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { StageCommandDto } from './stage.dto';
import { StageService } from './stage.service';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';

@ApiTags('stage-requests') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/stage-request-commands')
export class StageController {
  constructor(private readonly stage: StageService) {}
  @Post() @HttpCode(200) @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Submit a viewer stage request or a host decision' })
  @ApiResponse({ status: 200, description: 'Request, participant and sessionVersion in the global envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Operation conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  submit(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined, @Body() body: StageCommandDto, @Req() request: SessionRequest) {
    return this.stage.submit(id, key, body, request.sessionIdentity);
  }
}
