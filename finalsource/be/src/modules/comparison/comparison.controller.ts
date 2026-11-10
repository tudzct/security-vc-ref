import { Body, Controller, Delete, Get, Headers, Param, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ComparisonService } from './comparison.service';
import { ComparisonTokenService } from './comparison-token.service';
import { comparisonError } from './comparison-error';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@ApiTags('comparison')
@Controller('v1/comparison')
export class ComparisonController {
  constructor(private readonly comparison: ComparisonService, private readonly tokens: ComparisonTokenService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current browser product comparison' })
  async getComparison(@Headers('cookie') cookie: string | undefined, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.comparison.getComparison(context.tokenHash);
  }

  @Put('items/:variantId')
  @ApiOperation({ summary: 'Ensure one exact variant is included in comparison' })
  async include(@Headers('cookie') cookie: string | undefined, @Param('variantId') variantId: string, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.validateVariantId(variantId);
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.comparison.include(context.tokenHash, variantId);
  }

  @Delete('items/:variantId')
  @ApiOperation({ summary: 'Ensure one exact variant is absent from comparison' })
  async remove(@Headers('cookie') cookie: string | undefined, @Param('variantId') variantId: string, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.validateVariantId(variantId);
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.comparison.remove(context.tokenHash, variantId);
  }

  private validateVariantId(variantId: string): void {
    if (!uuidPattern.test(variantId)) throw comparisonError.validation({ variantId: ['Variant ID must be a UUID.'] });
  }

  private rejectUnsupported(body: unknown, query: Record<string, unknown>): void {
    const errors: Record<string, string[]> = {};
    if (body !== undefined && body !== null && (typeof body !== 'object' || Object.keys(body).length > 0)) errors.body = ['Request body is not accepted.'];
    if (Object.keys(query).length > 0) errors.query = ['Query parameters are not accepted.'];
    if (Object.keys(errors).length > 0) throw comparisonError.validation(errors);
  }

  private context(cookie: string | undefined): { tokenHash: string; cookieHeader?: string } {
    const cookieValue = this.tokens.readCookie(cookie);
    const verified = this.tokens.verify(cookieValue);
    if (verified && cookieValue) return { tokenHash: verified.tokenHash };
    const issued = this.tokens.issue();
    return { tokenHash: issued.tokenHash, cookieHeader: this.tokens.cookieHeader(issued.cookieValue) };
  }
}
