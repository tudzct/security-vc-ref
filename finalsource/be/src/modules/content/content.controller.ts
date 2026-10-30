import { BadRequestException, Body, Controller, Get, Header, Headers, HttpCode, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiHeader, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { SessionAuthGuard, type SessionRequest } from '../sessions/session-auth.guard';
import { safeMessage } from '../sessions/session-data';
import { ContentCommandDto } from './content.dto';
import { ContentService } from './content.service';
import { ContentSources } from './content-source.service';
@ApiTags('content-sharing') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('v1/sessions/:sessionId/content-share/commands')
export class ContentController {
  constructor(private readonly service: ContentService) {}
  @Post() @HttpCode(200) @Header('Cache-Control', 'no-store') @ApiHeader({ name: 'Idempotency-Key', required: true })
  command(@Param('sessionId') id: string, @Headers('idempotency-key') key: string | undefined, @Body() dto: ContentCommandDto, @Req() request: SessionRequest) {
    if (!request.is('application/json') || Object.keys(request.query).length || request.rawHeaders.filter((v, i) => i % 2 === 0 && v.toLowerCase() === 'idempotency-key').length !== 1) throw new BadRequestException(safeMessage);
    return this.service.command(id, key, dto, request.sessionIdentity);
  }
}
@ApiTags('local-content-adapter') @ApiBearerAuth() @UseGuards(SessionAuthGuard)
@Controller('adapters/content/sessions/:sessionId/sources')
export class ContentAdapterController {
  constructor(private readonly sources: ContentSources) {}
  @Post() @HttpCode(201) @Header('Cache-Control', 'no-store') @ApiConsumes('application/json', 'application/pdf')
  register(@Param('sessionId') id: string, @Body() body: unknown, @Req() request: SessionRequest) {
    if (Object.keys(request.query).length) throw new BadRequestException(safeMessage);
    if (request.is('application/pdf') && Buffer.isBuffer(body)) return this.sources.register(id, request.sessionIdentity, body);
    if (!request.is('application/json') || !body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 1 || !('kind' in body) || body.kind !== 'SCREEN') throw new BadRequestException(safeMessage);
    return this.sources.register(id, request.sessionIdentity);
  }
  // This adapter returns bytes, not a domain JSON response. The domain command uses the global envelope.
  @Get(':sourceReference') @Header('Cache-Control', 'no-store')
  async pdf(@Param('sessionId') id: string, @Param('sourceReference') ref: string, @Req() request: SessionRequest, @Res() response: Response): Promise<void> {
    if (Object.keys(request.query).length) throw new BadRequestException(safeMessage);
    const bytes = await this.sources.pdf(id, ref, request.sessionIdentity);
    response.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="presentation.pdf"', 'Cache-Control': 'no-store', 'Content-Security-Policy': "sandbox; default-src 'none'", 'X-Content-Type-Options': 'nosniff' }).send(bytes);
  }
}
