import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Param, Post, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CheckoutService } from './checkout.service';
import { CheckoutQuoteIdDto, CreateCheckoutQuoteDto, EmptyCheckoutQueryDto, PlaceOrderDto } from './dto/checkout.dto';
import { TrackOrderDto } from './dto/track-order.dto';
import { TrackingService } from './tracking.service';
import { OrderDetailsService } from './order-details.service';
import { CheckoutError } from './checkout-error';
import type { Request } from 'express';

const cookieName = 'clicon_cart';
const sessionCookieName = 'clicon_session';

@ApiTags('Checkout')
@Controller('v1')
export class CheckoutController {
  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly trackingService: TrackingService,
    private readonly orderDetails: OrderDetailsService,
  ) {}

  @Get('checkout/orders/:orderId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read an order receipt in its originating browser' })
  getOrder(
    @Headers('cookie') cookie: string | undefined,
    @Param('orderId') orderId: string,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
  ) {
    const bodyHasKeys = typeof request.body === 'object' && request.body !== null && Object.keys(request.body).length > 0;
    if (!uuidPattern.test(orderId) || Object.keys(query).length > 0 || bodyHasKeys) {
      throw new CheckoutError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', {
        orderId: ['Order ID must be a UUID and the request must not contain a body or query parameters.'],
      });
    }
    return this.orderDetails.forBrowser(readCookie(cookie), orderId);
  }

  @Get('checkout/options')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read checkout delivery, payment, and pricing options' })
  @ApiResponse({ status: 200, description: 'Checkout options retrieved' })
  getOptions(@Query() _query: EmptyCheckoutQueryDto) {
    return this.checkoutService.getOptions();
  }

  @Post('checkout/quotes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a checkout quote for the current browser cart' })
  @ApiResponse({ status: 201, description: 'Checkout quote created' })
  createQuote(@Headers('cookie') cookie: string | undefined, @Body() body: CreateCheckoutQuoteDto) {
    return this.checkoutService.createQuote(readCookie(cookie, cookieName), readCookie(cookie, sessionCookieName), body);
  }

  @Get('checkout/quotes/:quoteId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read a browser-owned checkout quote and placement result' })
  @ApiResponse({ status: 200, description: 'Checkout retrieved' })
  getQuote(
    @Headers('cookie') cookie: string | undefined,
    @Param() parameters: CheckoutQuoteIdDto,
    @Query() _query: EmptyCheckoutQueryDto,
  ) {
    return this.checkoutService.getQuote(readCookie(cookie), parameters.quoteId);
  }

  @Post('orders')
  @ApiOperation({ summary: 'Atomically place the order represented by a checkout quote' })
  @ApiResponse({ status: 201, description: 'Order created' })
  @ApiResponse({ status: 200, description: 'Existing idempotent order returned' })
  async placeOrder(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: PlaceOrderDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.checkoutService.placeOrder(readCookie(cookie, cookieName), readCookie(cookie, sessionCookieName), body.quoteId);
    response.status(result.created ? HttpStatus.CREATED : HttpStatus.OK);
    return { message: result.message, data: result.data };
  }

  @Post('orders/track')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read tracking for an order placed by the current browser' })
  @ApiResponse({ status: 200, description: 'Order tracking retrieved' })
  @ApiResponse({ status: 404, description: 'No accessible matching order' })
  @ApiResponse({ status: 503, description: 'Tracking data is unavailable or inconsistent' })
  trackOrder(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: TrackOrderDto,
    @Query() _query: EmptyCheckoutQueryDto,
  ) {
    return this.trackingService.track(readCookie(cookie), body);
  }
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readCookie(header: string | undefined, expectedName = cookieName): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === expectedName) {
      try { return decodeURIComponent(value.join('=')); } catch { return null; }
    }
  }
  return null;
}
