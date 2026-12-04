import { Body, Controller, Get, HttpCode, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { CheckoutApiError } from './checkout-api-error';
import { AccountOrdersService } from './account-orders.service';

const SESSION_COOKIE_NAME = 'clicon_session';
const PAGE_SIZE = 12;

@Controller('v1/account/orders')
export class AccountOrdersController {
  constructor(private readonly orders: AccountOrdersService) {}

  @Get()
  @HttpCode(200)
  async list(@Req() request: Request, @Query() query: Record<string, unknown>, @Body() body: unknown) {
    this.assertNoGetBody(request, body);
    const keys = Object.keys(query);
    if (keys.some((key) => key !== 'page') || keys.length > 1) this.validationError();
    const rawPage = query.page;
    if (rawPage !== undefined && (typeof rawPage !== 'string' || !/^\d+$/.test(rawPage))) this.validationError();
    const page = rawPage === undefined ? 1 : Number(rawPage);
    if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) this.validationError();
    const sessionToken = this.readSessionToken(request);
    return { message: 'Order history retrieved.', data: await this.orders.list(sessionToken, page, PAGE_SIZE) };
  }

  private readSessionToken(request: Request): string | null {
    const header = request.headers.cookie;
    if (!header) return null;
    for (const part of header.split(';')) {
      const separator = part.indexOf('=');
      if (separator < 0 || part.slice(0, separator).trim() !== SESSION_COOKIE_NAME) continue;
      const value = part.slice(separator + 1).trim();
      return value.length > 0 && value.length <= 4096 ? value : null;
    }
    return null;
  }

  private assertNoGetBody(request: Request, body: unknown): void {
    const contentLength = Number(request.headers['content-length'] ?? '0');
    if (contentLength > 0 || typeof request.headers['transfer-encoding'] === 'string' || body !== undefined) this.validationError();
  }

  private validationError(): never {
    throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', { page: ['Page must be an integer from 1 to 1000000.'] });
  }
}
