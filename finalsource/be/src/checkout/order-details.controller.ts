import { Body, Controller, Get, HttpCode, Post, Query, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { CheckoutApiError } from './checkout-api-error';
import { OrderDetailsService } from './order-details.service';

const SESSION_COOKIE_NAME = 'clicon_session';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Controller('v1')
export class OrderDetailsController {
  constructor(private readonly orders: OrderDetailsService, private readonly config: ConfigService) {}

  @Get('account/orders/:orderId')
  async accountDetail(@Req() request: Request, @Query() query: Record<string, unknown>, @Body() body: unknown) {
    const orderId = this.validateRequest(request, query, body);
    return { message: 'Order details retrieved.', data: { order: await this.orders.accountDetail(orderId, this.readCookie(request, SESSION_COOKIE_NAME) ?? null) } };
  }

  @Get('checkout/orders/:orderId')
  async checkoutDetail(@Req() request: Request, @Query() query: Record<string, unknown>, @Body() body: unknown) {
    const orderId = this.validateRequest(request, query, body);
    const cookieName = this.config.getOrThrow<string>('app.checkoutContextCookieName');
    return { message: 'Order details retrieved.', data: { order: await this.orders.checkoutDetail(orderId, this.readCookie(request, cookieName)) } };
  }

  @Get('account/orders/:orderId/review')
  async accountReview(@Req() request: Request, @Query() query: Record<string, unknown>, @Body() body: unknown) {
    const orderId = this.validateRequest(request, query, body);
    const result = await this.orders.getAccountReview(orderId, this.readCookie(request, SESSION_COOKIE_NAME) ?? null);
    return { message: 'Order review retrieved.', data: result };
  }

  @Post('account/orders/:orderId/review')
  @HttpCode(200)
  async submitAccountReview(
    @Req() request: Request,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const orderId = this.validateReviewPath(request, query);
    const result = await this.orders.submitAccountReview(orderId, this.readCookie(request, SESSION_COOKIE_NAME) ?? null, body);
    if (result.created) response.status(201);
    return { message: 'Review submitted.', data: { review: result.review } };
  }

  private validateRequest(request: Request, query: Record<string, unknown>, body: unknown): string {
    const contentLength = Number(request.headers['content-length'] ?? '0');
    if (contentLength > 0 || typeof request.headers['transfer-encoding'] === 'string' || body !== undefined || Object.keys(query).length > 0) {
      throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
    const orderId = request.params.orderId;
    if (typeof orderId !== 'string' || !UUID.test(orderId)) throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    return orderId;
  }

  private validateReviewPath(request: Request, query: Record<string, unknown>): string {
    if (Object.keys(query).length > 0) throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    const orderId = request.params.orderId;
    if (typeof orderId !== 'string' || !UUID.test(orderId)) throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    return orderId;
  }

  private readCookie(request: Request, name: string): string | undefined {
    const header = request.headers.cookie;
    if (!header) return undefined;
    for (const part of header.split(';')) {
      const separator = part.indexOf('=');
      if (separator >= 0 && part.slice(0, separator).trim() === name) return part.slice(separator + 1).trim();
    }
    return undefined;
  }
}
