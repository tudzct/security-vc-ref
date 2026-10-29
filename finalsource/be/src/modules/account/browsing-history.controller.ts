import { Body, Controller, Get, HttpCode, HttpStatus, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JsonContentTypeGuard } from '../auth/json-content-type.guard';
import { BrowsingHistoryRequestGuard } from './browsing-history-request.guard';
import { BrowsingHistoryService } from './browsing-history.service';
import { BrowsingHistoryPreferenceDto, BrowsingHistoryQueryDto, RecordProductViewDto } from './dto/browsing-history.dto';

const sessionCookieName = 'clicon_session';

@ApiTags('account-browsing-history')
@Controller('v1/account/browsing-history')
@UseGuards(BrowsingHistoryRequestGuard)
export class BrowsingHistoryController {
  constructor(private readonly history: BrowsingHistoryService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve one account browsing-history page' })
  @ApiResponse({ status: 200 })
  async getHistory(@Req() request: Request, @Query() query: BrowsingHistoryQueryDto) {
    return { message: 'Browsing history retrieved.', data: await this.history.getHistory(this.readCookie(request.headers.cookie), query) };
  }

  @Put('preference')
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set the browsing-history recording preference' })
  @ApiResponse({ status: 200 })
  async setPreference(@Req() request: Request, @Body() dto: BrowsingHistoryPreferenceDto) {
    return { message: 'Browsing history preference saved.', data: await this.history.setPreference(this.readCookie(request.headers.cookie), dto.enabled) };
  }

  @Post('views')
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process one successful product-route visit' })
  @ApiResponse({ status: 200 })
  async recordView(@Req() request: Request, @Body() dto: RecordProductViewDto) {
    return { message: 'Product view processed.', data: await this.history.recordView(this.readCookie(request.headers.cookie), dto.productId) };
  }

  private readCookie(header: string | undefined): string | null {
    if (!header) return null;
    const values = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith(`${sessionCookieName}=`));
    if (values.length !== 1) return null;
    try { return decodeURIComponent(values[0].slice(sessionCookieName.length + 1)); } catch { return null; }
  }
}
