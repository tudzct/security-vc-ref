import { Body, CanActivate, Controller, ExecutionContext, Get, HttpCode, HttpException, Injectable, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { LoginService } from '../auth/login.service';
import { HistoryPreferenceDto, RecordHistoryViewDto, historyError, parseHistoryQuery } from './browsing-history.contract';
import { BrowsingHistoryService } from './browsing-history.service';

type HistoryRequest = Request & { historyOwner: string };

@Injectable()
export class BrowsingHistoryGuard implements CanActivate {
  constructor(private readonly login: LoginService, private readonly config: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<HistoryRequest>();
    const response = context.switchToHttp().getResponse<Response>();
    response.setHeader('Cache-Control', 'private, no-store');
    const cookie = (request.headers.cookie ?? '').split(';').map(part => part.trim())
      .filter(part => part.startsWith('clicon_session='));
    let session: Awaited<ReturnType<LoginService['session']>>;
    try {
      session = await this.login.session(cookie.length === 1 ? cookie[0].slice('clicon_session='.length) : undefined);
    } catch (error) {
      const status = error instanceof HttpException ? error.getStatus() : undefined;
      throw historyError(status === 401 ? 'UNAUTHENTICATED' : 'HISTORY_UNAVAILABLE');
    }
    request.historyOwner = session.user.id;
    const origin = request.headers.origin;
    if (request.method !== 'GET' && (!request.is('application/json') ||
        (origin && !this.config.getOrThrow<string[]>('app.corsOrigins').includes(origin)))) {
      throw historyError('VALIDATION_ERROR');
    }
    return true;
  }
}

function query(request: Request): URLSearchParams {
  const marker = request.originalUrl.indexOf('?');
  return new URLSearchParams(marker < 0 ? '' : request.originalUrl.slice(marker + 1));
}

@Controller('v1/account/browsing-history')
@UseGuards(BrowsingHistoryGuard)
export class BrowsingHistoryController {
  constructor(private readonly history: BrowsingHistoryService) {}

  @Get()
  async read(@Req() request: HistoryRequest): Promise<object> {
    if ((request.headers['content-length'] ?? '0') !== '0' || request.headers['transfer-encoding'] ||
        (request.body !== undefined && Object.keys(request.body as object).length > 0)) {
      throw historyError('VALIDATION_ERROR');
    }
    const data = await this.history.read(request.historyOwner, parseHistoryQuery(query(request)));
    return { message: 'Browsing history retrieved.', data };
  }

  @Put('preference')
  async preference(@Req() request: HistoryRequest, @Body() body: HistoryPreferenceDto): Promise<object> {
    if (query(request).size || typeof body?.enabled !== 'boolean') throw historyError('VALIDATION_ERROR');
    const data = await this.history.preference(request.historyOwner, body.enabled);
    return { message: 'Browsing history preference saved.', data };
  }

  @Post('views')
  @HttpCode(200)
  async record(@Req() request: HistoryRequest, @Body() body: RecordHistoryViewDto): Promise<object> {
    if (query(request).size || typeof body?.productId !== 'string') throw historyError('VALIDATION_ERROR');
    const recorded = await this.history.record(request.historyOwner, body.productId.toLowerCase());
    return { message: 'Product view processed.', data: { recorded } };
  }
}
