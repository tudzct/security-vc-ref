import { BadRequestException, Controller, Delete, Get, Param, Put, Req, Res } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { ComparisonService } from './comparison.service';

@Controller('v1/comparison')
export class ComparisonController {
  constructor(private readonly comparison: ComparisonService) {}

  private validate(request: Request, mutation = false): void {
    const body = request.body as unknown;
    const hasBody = body !== undefined && (typeof body !== 'object' || body === null || Array.isArray(body) || Object.keys(body).length > 0);
    const length = request.get('content-length');
    if (new URL(request.originalUrl, 'http://local').search || hasBody || (length && length !== '0') || request.get('transfer-encoding')) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
    if (mutation && (request.get('sec-fetch-site') === 'cross-site' || (request.get('origin') && request.get('origin') !== `${request.protocol}://${request.get('host')}`))) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
  }
  private token(request: Request): string | undefined {
    const value = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('clicon_comparison='))?.slice('clicon_comparison='.length);
    return value && /^[a-f0-9]{64}$/.test(value) ? value : undefined;
  }
  private variant(value: string): string {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
    return value.toLowerCase();
  }
  @Get()
  async read(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<object> {
    response.setHeader('Cache-Control', 'no-store');
    this.validate(request);
    return { message: 'Comparison retrieved.', data: { comparison: await this.comparison.read(this.token(request)) } };
  }
  private async change(request: Request, response: Response, variantId: string, included: boolean): Promise<object> {
    response.setHeader('Cache-Control', 'no-store');
    this.validate(request, true);
    const id = this.variant(variantId);
    const token = this.token(request) ?? randomBytes(32).toString('hex');
    const data = await this.comparison.mutate(token, id, included);
    response.cookie('clicon_comparison', token, { httpOnly: true, sameSite: 'lax', secure: request.secure || request.get('x-forwarded-proto') === 'https', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return { message: included ? 'Added to comparison.' : 'Removed from comparison.', data };
  }
  @Put('items/:variantId')
  async include(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Param('variantId') variantId: string): Promise<object> {
    return this.change(request, response, variantId, true);
  }
  @Delete('items/:variantId')
  async remove(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Param('variantId') variantId: string): Promise<object> {
    return this.change(request, response, variantId, false);
  }
}
