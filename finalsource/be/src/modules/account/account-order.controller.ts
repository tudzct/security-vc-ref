import { Controller, Get, HttpCode, HttpStatus, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccountOrderRequestGuard } from './account-order-request.guard';
import { AccountOrderService } from './account-order.service';

@ApiTags('account-orders')
@Controller('v1/account/orders')
@UseGuards(AccountOrderRequestGuard)
export class AccountOrderController {
  constructor(private readonly orders: AccountOrderService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve the authenticated customer order history' })
  @ApiResponse({ status: 200 })
  async list(@Req() request: Request) {
    const rawPage = request.query.page;
    const page = typeof rawPage === 'string' ? Number(rawPage) : 1;
    return { message: 'Order history retrieved.', data: await this.orders.list(this.sessionToken(request.headers.cookie), page) };
  }

  private sessionToken(header: string | undefined): string | null {
    if (!header) return null;
    const matches = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith('clicon_session='));
    if (matches.length !== 1) return null;
    try { return decodeURIComponent(matches[0].slice('clicon_session='.length)); } catch { return null; }
  }
}
