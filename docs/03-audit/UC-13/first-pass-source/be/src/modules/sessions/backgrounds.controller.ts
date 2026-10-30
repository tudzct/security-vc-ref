import { BadRequestException, Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BackgroundsService } from './backgrounds.service';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { safeMessage } from './session-data';

@ApiTags('virtual-backgrounds') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/virtual-backgrounds')
export class BackgroundsController {
  constructor(private readonly backgrounds: BackgroundsService) {}
  @Get() @ApiOperation({ summary: 'Read the active virtual background catalog, including before join' })
  @ApiResponse({ status: 200, description: 'Active backgroundId/name/assetReference items in the global envelope' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  list(@Query() query: Record<string, unknown>, @Req() request: SessionRequest) {
    if (!request.headers.accept || !request.accepts('application/json') || Object.keys(query).length
      || request.headers['transfer-encoding'] || Number(request.headers['content-length'] ?? 0) > 0) throw new BadRequestException(safeMessage);
    return this.backgrounds.list();
  }
}
