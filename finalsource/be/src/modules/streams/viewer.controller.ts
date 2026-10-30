import { BadRequestException, Controller, Get, Header, Logger, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard, type SessionRequest } from '../sessions/session-auth.guard';
import { safeMessage } from '../sessions/session-data';
import { ViewerService, type ViewerSession } from './viewer.service';

@Controller('v1/sessions/:sessionId/live-stream/view')
@ApiTags('live-stream') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
export class ViewerController {
  private readonly logger = new Logger('ViewerSecurity');
  constructor(private readonly viewer: ViewerService) {}
  @Get() @Header('Cache-Control', 'no-store') @ApiOperation({ summary: 'Read the authenticated viewer stream representation without domain writes' })
  @ApiResponse({ status: 200, description: 'ViewerSession in the global success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Viewer access rejected' })
  @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  view(@Param('sessionId') sessionId: string, @Req() request: SessionRequest): Promise<ViewerSession> {
    if (Object.keys(request.query).length || request.headers['transfer-encoding']
      || (request.headers['content-length'] !== undefined && request.headers['content-length'] !== '0')) {
      this.logger.warn({ event: 'viewer_validation_rejected', outcome: 'rejected' });
      throw new BadRequestException(safeMessage);
    }
    return this.viewer.view(sessionId, request.sessionIdentity);
  }
}
