import { Body, Controller, Delete, Get, HttpCode, Param, Put, Query, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { ComparisonVariantParamDto } from './dto/comparison-variant-param.dto';
import { ComparisonService } from './comparison.service';
import { isValidComparisonToken } from './comparison-token';

const COOKIE_NAME = 'clicon_comparison';
@Controller('v1/comparison')
export class ComparisonController {
  constructor(private readonly comparisons: ComparisonService, private readonly config: ConfigService) {}

  @Get()
  @HttpCode(200)
  async getComparison(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
  ): Promise<{ message: string; data: { comparison: Awaited<ReturnType<ComparisonService['getComparison']>>['comparison'] } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.comparisons.getComparison(this.readToken(request));
    if (result.browserToken) this.setSessionCookie(response, result.browserToken);
    return { message: 'Comparison retrieved.', data: { comparison: result.comparison } };
  }

  @Put('items/:variantId')
  @HttpCode(200)
  async includeVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
    @Param() params: ComparisonVariantParamDto,
  ): Promise<{ message: string; data: { variantId: string; included: true; itemCount: number } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.comparisons.includeVariant(this.readToken(request), params.variantId);
    this.setPersistentCookie(response, result.browserToken);
    return { message: 'Added to comparison.', data: { variantId: params.variantId, included: true, itemCount: result.itemCount } };
  }

  @Delete('items/:variantId')
  @HttpCode(200)
  async removeVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
    @Param() params: ComparisonVariantParamDto,
  ): Promise<{ message: string; data: { variantId: string; included: false; itemCount: number } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.comparisons.removeVariant(this.readToken(request), params.variantId);
    this.setPersistentCookie(response, result.browserToken);
    return { message: 'Removed from comparison.', data: { variantId: params.variantId, included: false, itemCount: result.itemCount } };
  }

  private readToken(request: Request): string | undefined {
    const header = request.headers.cookie;
    if (!header) return undefined;
    for (const pair of header.split(';')) {
      const separator = pair.indexOf('=');
      if (separator < 0 || pair.slice(0, separator).trim() !== COOKIE_NAME) continue;
      const value = pair.slice(separator + 1).trim();
      return isValidComparisonToken(
        value,
        this.config.getOrThrow<string>('app.comparisonHmacSecret'),
        this.config.getOrThrow<number>('app.comparisonTokenBytes'),
      ) ? value : undefined;
    }
    return undefined;
  }

  private assertEmptyRequest(request: Request, body: unknown, query: Record<string, unknown>): void {
    const bodyLength = Number(request.headers['content-length'] ?? '0');
    const chunkedBody = typeof request.headers['transfer-encoding'] === 'string';
    const nonEmptyBody = typeof body === 'object' && body !== null && Object.keys(body).length > 0;
    if (Object.keys(query).length > 0 || bodyLength > 0 || chunkedBody || nonEmptyBody) {
      throw new CatalogApiError(400, 'Please correct the highlighted fields.');
    }
  }

  private setPersistentCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Max-Age=${this.config.getOrThrow<number>('app.comparisonTokenMaxAgeSeconds')}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }

  private setSessionCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }
}
