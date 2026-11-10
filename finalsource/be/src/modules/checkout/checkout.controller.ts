import { Body, Controller, Get, Headers, HttpCode, Param, ParseUUIDPipe, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CartTokenService } from '../cart/cart-token.service';
import { checkoutError } from './checkout-error';
import { CheckoutService } from './checkout.service';
import { CreateQuoteDto, PlaceOrderDto } from './dto/checkout.dto';
import { SessionAuthService } from '../auth/session-auth.service';

@Controller('v1')
export class CheckoutController {
  constructor(private readonly service: CheckoutService, private readonly tokens: CartTokenService, private readonly sessions: SessionAuthService) {}
  @Get('checkout/options') options(@Query() query: Record<string, string>) { this.noQuery(query); return this.service.options(); }
  @Post('checkout/quotes') async quote(@Headers('cookie') cookie: string | undefined, @Body() body: CreateQuoteDto, @Res({ passthrough: true }) response: Response) { const c = this.context(cookie, response); const accountId = await this.sessions.resolveOptionalCustomerId(this.sessionToken(cookie)); response.status(201); return this.service.createQuote(c, accountId, body); }
  @Get('checkout/quotes/:quoteId') read(@Headers('cookie') cookie: string | undefined, @Param('quoteId', new ParseUUIDPipe({ version: '4' })) id: string, @Query() query: Record<string, string>) { this.noQuery(query); return this.service.readQuote(id, this.context(cookie)); }
  @Post('orders') @HttpCode(201) async place(@Headers('cookie') cookie: string | undefined, @Body() body: PlaceOrderDto, @Res({ passthrough: true }) response: Response) { const placed = await this.service.placeOrder(body.quoteId, this.context(cookie), this.sessionToken(cookie)); response.status(placed.repeated ? 200 : 201); return placed.result; }
  private noQuery(query: Record<string, string>) { if (Object.keys(query).length) throw checkoutError.validation({ query: ['Query parameters are not accepted.'] }); }
  private context(cookie: string | undefined, response?: Response) { const verified = this.tokens.verify(this.tokens.readCookie(cookie)); if (verified) return verified.tokenHash; const issued = this.tokens.issue(); if (response) response.setHeader('Set-Cookie', this.tokens.cookieHeader(issued.cookieValue)); return issued.tokenHash; }
  private sessionToken(cookie: string | undefined): string | null { if (!cookie) return null; const matches = cookie.split(';').map((part) => part.trim()).filter((part) => part.startsWith('clicon_session=')); if (matches.length !== 1) return null; try { return decodeURIComponent(matches[0].slice('clicon_session='.length)); } catch { return null; } }
}
