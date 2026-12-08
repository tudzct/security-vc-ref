import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Post, Put, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { BrowsingHistoryService } from './browsing-history.service';
import { RecordBrowsingHistoryViewDto } from './dto/record-browsing-history-view.dto';
import { SetBrowsingHistoryPreferenceDto } from './dto/set-browsing-history-preference.dto';

@Controller('v1/account/browsing-history')
export class BrowsingHistoryController {
  constructor(private readonly browsingHistoryService: BrowsingHistoryService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  getHistory(@Query() query: Record<string, unknown>, @Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<unknown> {
    this.rejectQueryBody(query, request);
    return this.browsingHistoryService.getHistory(query, request, response);
  }

  @Put('preference')
  @HttpCode(HttpStatus.OK)
  setPreference(
    @Body() body: SetBrowsingHistoryPreferenceDto,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    if (Object.keys(query).length > 0 || !body || !Object.prototype.hasOwnProperty.call(body, 'enabled')) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    return this.browsingHistoryService.setPreference(body.enabled, request, response);
  }

  @Post('views')
  @HttpCode(HttpStatus.OK)
  recordView(
    @Body() body: RecordBrowsingHistoryViewDto,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    if (Object.keys(query).length > 0 || !body || !Object.prototype.hasOwnProperty.call(body, 'productId')) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    return this.browsingHistoryService.recordView(body.productId, request, response);
  }

  private rejectQueryBody(query: Record<string, unknown>, request: Request): void {
    const body = request.body;
    const hasBody = typeof body === 'object' && body !== null && (Array.isArray(body) || Object.keys(body).length > 0);
    if (hasBody || Array.isArray(body) || Object.keys(query).some((key) => !['q', 'date', 'page', 'revision'].includes(key))) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
  }
}
