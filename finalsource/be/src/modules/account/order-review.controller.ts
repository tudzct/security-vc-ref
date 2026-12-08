import { BadRequestException, Body, Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CreateOrderReviewDto } from './dto/create-order-review.dto';
import { OrderReviewService } from './order-review.service';

@Controller('v1/account/orders/:orderId/review')
export class OrderReviewController {
  constructor(private readonly orderReviewService: OrderReviewService) {}

  @Get()
  getReviewState(
    @Param('orderId') orderId: string,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    this.rejectQuery(query);
    this.rejectBody(request);
    return this.orderReviewService.getReviewState(orderId, request, response);
  }

  @Post()
  async createReview(
    @Param('orderId') orderId: string,
    @Body() body: CreateOrderReviewDto,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    this.rejectQuery(query);
    if (!body || !Object.prototype.hasOwnProperty.call(body, 'rating') || !Object.prototype.hasOwnProperty.call(body, 'feedback')) {
      throw new BadRequestException({ message: 'Please correct the highlighted fields.', errors: { body: ['rating and feedback are required.'] } });
    }
    const result = await this.orderReviewService.createReview(orderId, body, request, response);
    response.status(result.httpStatus);
    return { message: result.message, data: { review: result.review } };
  }

  private rejectQuery(query: Record<string, unknown>): void {
    if (Object.keys(query).length > 0) {
      throw new BadRequestException({ message: 'Please correct the highlighted fields.', errors: { query: ['Query parameters are not supported.'] } });
    }
  }

  private rejectBody(request: Request): void {
    const body: unknown = request.body;
    const contentLengthHeader = request.headers['content-length'];
    const contentLength = typeof contentLengthHeader === 'string' ? Number(contentLengthHeader) : 0;
    const transferEncoding = request.headers['transfer-encoding'];
    const hasBody = contentLength > 0 || (typeof transferEncoding === 'string' && transferEncoding.length > 0) ||
      (typeof body === 'object' && body !== null && (Array.isArray(body) || Object.keys(body).length > 0)) ||
      (typeof body === 'string' && body.length > 0);
    if (hasBody || Array.isArray(body)) {
      throw new BadRequestException({ message: 'Please correct the highlighted fields.', errors: { body: ['A request body is not supported.'] } });
    }
  }
}
