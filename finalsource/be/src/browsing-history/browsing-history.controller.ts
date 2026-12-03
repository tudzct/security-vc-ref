import { Body, Controller, Get, HttpCode, Post, Put, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { BrowsingHistoryPreferenceDto } from './dto/browsing-history-preference.dto';
import { BrowsingHistoryQueryDto } from './dto/browsing-history-query.dto';
import { RecordProductViewDto } from './dto/record-product-view.dto';
import { BrowsingHistoryService } from './browsing-history.service';
import { historyError } from './browsing-history-error';

const SESSION_COOKIE = 'clicon_session';

@Controller('v1/account/browsing-history')
export class BrowsingHistoryController {
  constructor(private readonly history: BrowsingHistoryService) {}

  @Get()
  @HttpCode(200)
  async getHistory(
    @Req() request: Request,
    @Body() body: unknown,
    @Query() query: BrowsingHistoryQueryDto,
  ): Promise<{ message: string; data: Awaited<ReturnType<BrowsingHistoryService['getHistory']>> }> {
    this.assertGetHasNoBody(request, body);
    return { message: 'Browsing history retrieved.', data: await this.history.getHistory(this.readSessionToken(request), query) };
  }

  @Put('preference')
  @HttpCode(200)
  async setPreference(
    @Req() request: Request,
    @Body() body: BrowsingHistoryPreferenceDto,
    @Query() query: Record<string, unknown>,
  ): Promise<{ message: string; data: Awaited<ReturnType<BrowsingHistoryService['setPreference']>> }> {
    if (Object.keys(query).length > 0) return this.validationError();
    const result = await this.history.setPreference(this.readSessionToken(request), body.enabled);
    return { message: 'Browsing history preference saved.', data: result };
  }

  @Post('views')
  @HttpCode(200)
  async recordView(
    @Req() request: Request,
    @Body() body: RecordProductViewDto,
    @Query() query: Record<string, unknown>,
  ): Promise<{ message: string; data: Awaited<ReturnType<BrowsingHistoryService['recordProductView']>> }> {
    if (Object.keys(query).length > 0) return this.validationError();
    const result = await this.history.recordProductView(this.readSessionToken(request), body.productId);
    return { message: 'Product view processed.', data: result };
  }

  private readSessionToken(request: Request): string | null {
    const header = request.headers.cookie;
    if (!header) return null;
    for (const part of header.split(';')) {
      const separator = part.indexOf('=');
      if (separator < 0 || part.slice(0, separator).trim() !== SESSION_COOKIE) continue;
      const value = part.slice(separator + 1).trim();
      return value.length > 0 && value.length <= 4096 ? value : null;
    }
    return null;
  }

  private assertGetHasNoBody(request: Request, body: unknown): void {
    const contentLength = Number(request.headers['content-length'] ?? '0');
    const chunked = typeof request.headers['transfer-encoding'] === 'string';
    const nonEmptyBody = typeof body === 'object' && body !== null && Object.keys(body).length > 0;
    if (contentLength > 0 || chunked || nonEmptyBody) this.validationError();
  }

  private validationError(): never {
    throw historyError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
  }
}
