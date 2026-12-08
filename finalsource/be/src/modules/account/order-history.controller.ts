import { BadRequestException, Controller, Get, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrderHistoryQueryDto } from './dto/order-history-query.dto';
import { OrderHistoryService } from './order-history.service';

@ApiTags('account')
@Controller('v1/account')
export class OrderHistoryController {
  constructor(private readonly orderHistoryService: OrderHistoryService) {}

  @Get('orders')
  @ApiOperation({ summary: 'Read the authenticated account order history' })
  getOrders(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Query() query: OrderHistoryQueryDto): Promise<Record<string, unknown>> {
    const requestBody: unknown = request.body;
    const bodyRecord = typeof requestBody === 'object' && requestBody !== null ? requestBody : {};
    if (Object.keys(query).some((key) => key !== 'page') || Array.isArray(query.page) || Object.keys(bodyRecord).length > 0) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    }
    const page = query.page === undefined ? 1 : Number(query.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000 || (query.page !== undefined && !/^[1-9][0-9]{0,5}$/u.test(query.page))) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    }
    return this.orderHistoryService.getPage(request, response, page).then((data) => ({ message: 'Order history retrieved.', data }));
  }
}
