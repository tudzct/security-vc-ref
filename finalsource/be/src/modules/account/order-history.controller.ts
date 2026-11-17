import { Controller, Get, Headers, HttpCode, HttpStatus, Param, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccountError } from './account-error';
import { AccountService } from './account.service';
import { OrderDetailsService } from '../checkout/order-details.service';

const sessionCookie = 'clicon_session';
const pagePattern = /^(?:[1-9]\d{0,5}|1000000)$/;

@ApiTags('Account orders')
@Controller('v1/account/orders')
export class OrderHistoryController {
  constructor(private readonly accountService: AccountService, private readonly orderDetails: OrderDetailsService) {}

  @Get(':orderId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read one order owned by the authenticated customer' })
  getOrder(
    @Headers('cookie') cookieHeader: string | undefined,
    @Param('orderId') orderId: string,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
  ) {
    validateDetailRequest(orderId, query, request);
    return this.orderDetails.forAccount(readCookie(cookieHeader, sessionCookie), orderId);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the authenticated customer order history' })
  @ApiResponse({ status: 200, description: 'Order history returned' })
  @ApiResponse({ status: 400, description: 'The page query or GET body is invalid' })
  @ApiResponse({ status: 401, description: 'An active verified session is required' })
  @ApiResponse({ status: 503, description: 'Order history data is unavailable or inconsistent' })
  getOrders(
    @Headers('cookie') cookieHeader: string | undefined,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
  ) {
    const bodyHasKeys = typeof request.body === 'object' && request.body !== null && Object.keys(request.body).length > 0;
    const pageValue = query.page;
    const validKeys = Object.keys(query).length === 0 || (Object.keys(query).length === 1 && 'page' in query);
    if (!validKeys || bodyHasKeys || Array.isArray(pageValue) || (pageValue !== undefined && (typeof pageValue !== 'string' || !pagePattern.test(pageValue)))) {
      throw new AccountError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', {
        page: ['Page must be an integer from 1 to 1000000.'],
      });
    }
    return this.accountService.getOrderHistory(readCookie(cookieHeader, sessionCookie), pageValue === undefined ? 1 : Number(pageValue));
  }
}

function validateDetailRequest(orderId: string, query: Record<string, unknown>, request: Request): void {
  const bodyHasKeys = typeof request.body === 'object' && request.body !== null && Object.keys(request.body).length > 0;
  if (!uuidPattern.test(orderId) || Object.keys(query).length > 0 || bodyHasKeys) {
    throw new AccountError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', {
      orderId: ['Order ID must be a UUID and the request must not contain a body or query parameters.'],
    });
  }
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const item of header.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
    try { return decodeURIComponent(item.slice(separator + 1).trim()); } catch { return undefined; }
  }
  return undefined;
}
