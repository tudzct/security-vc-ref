import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { CheckoutApiError } from './checkout-api-error';
import { CheckoutService } from './checkout.service';
import { CreateCheckoutQuoteDto } from './dto/create-checkout-quote.dto';
import { PlaceOrderDto } from './dto/place-order.dto';
import { TrackOrderDto } from './dto/track-order.dto';

const CART_COOKIE_NAME = 'clicon_cart';
const SESSION_COOKIE_NAME = 'clicon_session';

@Controller('v1')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService, private readonly config: ConfigService) {}

  @Get('checkout/options')
  getOptions(@Query() query: Record<string, unknown>) {
    this.rejectQuery(query);
    return { message: 'Checkout options retrieved.', data: this.checkout.getOptions() };
  }

  @Post('checkout/quotes')
  async createQuote(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: CreateCheckoutQuoteDto,
  ) {
    const result = await this.checkout.createQuote(this.readCookie(request, CART_COOKIE_NAME), this.readContextCookie(request), this.readCookie(request, SESSION_COOKIE_NAME) ?? null, body);
    this.setContextCookie(response, request, result.contextToken);
    return { message: 'Checkout quote created.', data: { checkout: result.checkout } };
  }

  @Get('checkout/quotes/:quoteId')
  async readQuote(@Req() request: Request, @Param('quoteId', new ParseUUIDPipe({ version: '4' })) quoteId: string, @Query() query: Record<string, unknown>) {
    this.rejectQuery(query);
    const result = await this.checkout.readQuote(quoteId, this.readContextCookie(request));
    return { message: 'Checkout retrieved.', data: result };
  }

  @Post('orders')
  @HttpCode(201)
  async placeOrder(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Body() body: PlaceOrderDto) {
    const result = await this.checkout.placeOrder(this.readContextCookie(request), this.readCookie(request, CART_COOKIE_NAME), this.readCookie(request, SESSION_COOKIE_NAME) ?? null, body.quoteId);
    response.statusCode = result.statusCode;
    return { message: 'Order placed successfully.', data: { order: result.order } };
  }

  @Post('orders/track')
  @HttpCode(200)
  async trackOrder(@Req() request: Request, @Body() body: TrackOrderDto, @Query() query: Record<string, unknown>) {
    this.rejectQuery(query);
    const tracking = await this.checkout.trackOrder(this.readContextCookie(request), body);
    return { message: 'Order tracking retrieved.', data: { tracking } };
  }

  private readContextCookie(request: Request): string | undefined {
    return this.readCookie(request, this.config.getOrThrow<string>('app.checkoutContextCookieName'));
  }

  private readCookie(request: Request, name: string): string | undefined {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) return undefined;
    for (const pair of cookieHeader.split(';')) {
      const separator = pair.indexOf('=');
      if (separator < 0 || pair.slice(0, separator).trim() !== name) continue;
      return pair.slice(separator + 1).trim();
    }
    return undefined;
  }

  private setContextCookie(response: Response, request: Request, token: string): void {
    const cookieName = this.config.getOrThrow<string>('app.checkoutContextCookieName');
    const cookiePath = this.config.getOrThrow<string>('app.checkoutContextCookiePath');
    const httpOnly = this.config.getOrThrow<boolean>('app.checkoutContextCookieHttpOnly');
    const sameSite = this.config.getOrThrow<string>('app.checkoutContextCookieSameSite');
    const maxAge = this.config.getOrThrow<number>('app.checkoutContextCookieMaxAgeSeconds');
    const loopback = ['localhost', '127.0.0.1', '::1'].includes(request.hostname.toLowerCase());
    const secure = request.secure || !loopback ? '; Secure' : '';
    const httpOnlyAttribute = httpOnly ? '; HttpOnly' : '';
    response.setHeader('Set-Cookie', `${cookieName}=${token}; Max-Age=${maxAge}; Path=${cookiePath}${httpOnlyAttribute}; SameSite=${sameSite}${secure}`);
  }

  private rejectQuery(query: Record<string, unknown>): void {
    if (Object.keys(query).length > 0) {
      throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
  }
}
