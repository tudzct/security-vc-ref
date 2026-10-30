import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Param, Post, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { JsonContentTypeGuard } from '../auth/json-content-type.guard';
import { CreateOrderReviewDto } from './dto/create-order-review.dto';
import { OrderReviewRequestGuard } from './order-review-request.guard';
import { OrderReviewService } from './order-review.service';

@ApiTags('order-reviews')
@Controller('v1/account/orders/:orderId/review')
@UseGuards(OrderReviewRequestGuard)
export class OrderReviewController {
  constructor(private readonly reviews: OrderReviewService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve review eligibility or the existing review for an owned order' })
  @ApiResponse({ status: 200 })
  async getState(@Param('orderId') orderId: string, @Headers('cookie') cookie: string | undefined) {
    return { message: 'Order review retrieved.', data: await this.reviews.getState(orderId, this.sessionToken(cookie)) };
  }

  @Post()
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create exactly one review for an owned delivered order' })
  @ApiResponse({ status: 201 })
  async create(@Param('orderId') orderId: string, @Headers('cookie') cookie: string | undefined, @Body() body: CreateOrderReviewDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.reviews.create(orderId, this.sessionToken(cookie), body);
    response.status(result.repeated ? HttpStatus.OK : HttpStatus.CREATED);
    return { message: 'Review submitted.', data: { review: result.review } };
  }

  private sessionToken(header: string | undefined): string | null {
    if (!header) return null;
    const matches = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith('clicon_session='));
    if (matches.length !== 1) return null;
    try { return decodeURIComponent(matches[0].slice('clicon_session='.length)); } catch { return null; }
  }
}
