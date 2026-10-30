import { BadRequestException, Body, Controller, Headers, Logger, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ReactionBodyPipe, reactionCodes, type ReactionCode } from './reaction.dto';
import { ReactionService } from './reaction.service';
import { SessionAuthGuard, type SessionRequest } from './session-auth.guard';
import { safeMessage } from './session-data';
@ApiTags('reactions') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/reactions')
export class ReactionController {
  private readonly logger = new Logger('ReactionSecurity');
  constructor(private readonly reactions: ReactionService) {}
  @Post() @ApiOperation({ summary: 'Create a reaction with immutable idempotent response' })
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiBody({ schema: { type: 'string', enum: [...reactionCodes] } })
  @ApiResponse({ status: 201, description: 'Created Reaction in success data.reaction' })
  @ApiResponse({ status: 400, description: 'Invalid request' }) @ApiResponse({ status: 401, description: 'Authentication rejected' })
  @ApiResponse({ status: 403, description: 'Access rejected' }) @ApiResponse({ status: 404, description: 'Resource unavailable' })
  @ApiResponse({ status: 409, description: 'Command conflict' }) @ApiResponse({ status: 422, description: 'Command rejected' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  create(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined, @Body(new ReactionBodyPipe()) reaction: ReactionCode, @Req() request: SessionRequest) {
    if (Object.keys(request.query).length || request.rawHeaders.filter((value, index) => index % 2 === 0 && value.toLowerCase() === 'idempotency-key').length !== 1) {
      this.logger.warn({ event: 'reaction_input_rejected', kind: 'wire' });
      throw new BadRequestException(safeMessage);
    }
    return this.reactions.create(id, key, reaction, request.sessionIdentity);
  }
}
