import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ComparisonService } from './comparison.service';
import { EmptyComparisonInputDto } from './dto/comparison.dto';

const cookieName = 'clicon_comparison';
const comparisonLifetimeMs = 7 * 24 * 60 * 60 * 1000;

@ApiTags('Comparison')
@Controller('v1/comparison')
export class ComparisonController {
  constructor(private readonly comparisonService: ComparisonService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the current browser comparison' })
  @ApiResponse({ status: 200, description: 'Comparison retrieved' })
  getComparison(@Headers('cookie') cookie: string | undefined, @Query() _query: EmptyComparisonInputDto) {
    return this.comparisonService.getComparison(readCookie(cookie));
  }

  @Put('items/:variantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ensure a product configuration is included in comparison' })
  async includeItem(@Headers('cookie') cookie: string | undefined, @Param('variantId', new ParseUUIDPipe()) variantId: string, @Body() _body: EmptyComparisonInputDto, @Query() _query: EmptyComparisonInputDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.comparisonService.includeItem(readCookie(cookie), variantId);
    writeCookie(response, result.browserToken);
    return { message: result.message, data: result.data };
  }

  @Delete('items/:variantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ensure a product configuration is absent from comparison' })
  async removeItem(@Headers('cookie') cookie: string | undefined, @Param('variantId', new ParseUUIDPipe()) variantId: string, @Body() _body: EmptyComparisonInputDto, @Query() _query: EmptyComparisonInputDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.comparisonService.removeItem(readCookie(cookie), variantId);
    writeCookie(response, result.browserToken);
    return { message: result.message, data: result.data };
  }
}

function readCookie(header: string | undefined): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === cookieName) return decodeURIComponent(value.join('='));
  }
  return null;
}

function writeCookie(response: Response, token: string): void {
  response.cookie(cookieName, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: comparisonLifetimeMs });
}
