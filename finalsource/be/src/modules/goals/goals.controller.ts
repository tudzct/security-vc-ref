import { Controller, Get, Header, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiInternalServerErrorResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedPrincipal } from '../auth/jwt.strategy';
import { GoalsResponseDto } from './dto/goals-response.dto';
import { GoalsService } from './goals.service';

type AuthenticatedRequest = Request & { user: AuthenticatedPrincipal };

@ApiTags('Goals') @ApiBearerAuth() @Controller('v1/goals') @UseGuards(JwtAuthGuard)
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}
  @Get() @Header('Cache-Control', 'no-store, max-age=0') @Header('Pragma', 'no-cache') @Header('Expires', '0')
  @ResponseMessage('Goals loaded successfully.')
  @ApiOperation({ summary: 'View current goals for the authenticated user' })
  @ApiOkResponse({ type: GoalsResponseDto }) @ApiUnauthorizedResponse({ description: 'Authentication is required' })
  @ApiInternalServerErrorResponse({ description: '500 Internal Server Error. Try again.' })
  list(@Req() request: AuthenticatedRequest): Promise<GoalsResponseDto> { return this.goalsService.list(request.user.userId); }

}
