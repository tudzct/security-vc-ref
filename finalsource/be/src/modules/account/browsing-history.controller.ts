import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Post, Put, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccountError } from './account-error';
import { BrowsingHistoryService } from './browsing-history.service';
import { BrowsingHistoryPreferenceDto, BrowsingHistoryQueryDto, RecordBrowsingHistoryViewDto } from './dto/browsing-history.dto';

const sessionCookie = 'clicon_session';

@ApiTags('Account browsing history')
@Controller('v1/account/browsing-history')
export class BrowsingHistoryController {
  constructor(private readonly historyService: BrowsingHistoryService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read filtered account browsing history' })
  @ApiResponse({ status: 200, description: 'Browsing history retrieved' })
  read(
    @Headers('cookie') cookieHeader: string | undefined,
    @Query() query: BrowsingHistoryQueryDto,
    @Req() request: Request,
  ): Promise<unknown> {
    this.assertNoBody(request.body);
    return this.historyService.read(readCookie(cookieHeader, sessionCookie), query);
  }

  @Put('preference')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set account browsing-history recording preference' })
  @ApiResponse({ status: 200, description: 'Browsing history preference saved' })
  preference(
    @Headers('cookie') cookieHeader: string | undefined,
    @Query() query: Record<string, unknown>,
    @Body() body: BrowsingHistoryPreferenceDto,
  ) {
    this.assertNoQuery(query);
    return this.historyService.setPreference(readCookie(cookieHeader, sessionCookie), body);
  }

  @Post('views')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process one successful product-route view' })
  @ApiResponse({ status: 200, description: 'Product view processed' })
  record(
    @Headers('cookie') cookieHeader: string | undefined,
    @Query() query: Record<string, unknown>,
    @Body() body: RecordBrowsingHistoryViewDto,
  ) {
    this.assertNoQuery(query);
    return this.historyService.record(readCookie(cookieHeader, sessionCookie), body);
  }

  private assertNoBody(body: unknown): void {
    if (typeof body === 'object' && body !== null && Object.keys(body).length > 0) this.invalid();
  }

  private assertNoQuery(query: Record<string, unknown>): void {
    if (Object.keys(query).length > 0) this.invalid();
  }

  private invalid(): never {
    throw new AccountError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
  }
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const item of header.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
    try { return decodeURIComponent(item.slice(separator + 1).trim()); } catch { return undefined; }
  }
  return undefined;
}
