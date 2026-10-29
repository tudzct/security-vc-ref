import { Controller, Get, Headers, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CartTokenService } from '../cart/cart-token.service';
import { OrderDetailRequestGuard } from './order-detail-request.guard';
import { OrderDetailService } from './order-detail.service';

@ApiTags('order-details')
@Controller('v1')
@UseGuards(OrderDetailRequestGuard)
export class OrderDetailController {
  constructor(private readonly details: OrderDetailService, private readonly browserTokens: CartTokenService) {}

  @Get('account/orders/:orderId')
  @ApiOperation({ summary: 'Retrieve one order owned by the authenticated customer' })
  @ApiResponse({ status: 200 })
  account(@Param('orderId') orderId: string, @Headers('cookie') cookie: string | undefined) {
    return this.details.forAccount(orderId, this.sessionToken(cookie));
  }

  @Get('checkout/orders/:orderId')
  @ApiOperation({ summary: 'Retrieve one order from its original checkout browser context' })
  @ApiResponse({ status: 200 })
  guest(@Param('orderId') orderId: string, @Headers('cookie') cookie: string | undefined) {
    const verified = this.browserTokens.verify(this.browserTokens.readCookie(cookie));
    return this.details.forBrowser(orderId, verified?.tokenHash ?? null);
  }

  private sessionToken(cookie: string | undefined): string | null {
    if (!cookie) return null;
    const matches = cookie.split(';').map((part) => part.trim()).filter((part) => part.startsWith('clicon_session='));
    if (matches.length !== 1) return null;
    try { return decodeURIComponent(matches[0].slice('clicon_session='.length)); } catch { return null; }
  }
}
