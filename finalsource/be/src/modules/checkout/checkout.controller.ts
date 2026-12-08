import { BadRequestException, Body, Controller, Get, HttpStatus, Param, ParseUUIDPipe, Post, Query, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { CheckoutService, type CheckoutOperationResponse } from './checkout.service';
import { CreateQuoteDto, PlaceOrderDto } from './dto/create-quote.dto';
import { TrackOrderDto } from './dto/track-order.dto';

@ApiTags('checkout')
@Controller('v1')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Get('checkout/options')
  @ApiOperation({ summary: 'Read supported checkout options and experiment pricing' })
  getOptions(@Query() query: Record<string, unknown>): CheckoutOperationResponse {
    this.rejectQuery(query);
    return this.checkoutService.getOptions();
  }

  @Post('checkout/quotes')
  @ApiOperation({ summary: 'Create a reviewable checkout quote' })
  @ApiBody({ type: CreateQuoteDto })
  async createQuote(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Query() query: Record<string, unknown>,
    @Body() body: CreateQuoteDto,
  ): Promise<CheckoutOperationResponse> {
    this.rejectQuery(query);
    const result = await this.checkoutService.createQuote(request, response, body);
    this.checkoutService.refreshContextCookie(request, response);
    return result;
  }

  @Get('checkout/quotes/:quoteId')
  @ApiOperation({ summary: 'Read quote state and order confirmation in its originating browser context' })
  getQuote(@Req() request: Request, @Param('quoteId', new ParseUUIDPipe()) quoteId: string, @Query() query: Record<string, unknown>): Promise<CheckoutOperationResponse> {
    this.rejectQuery(query);
    return this.checkoutService.getQuote(request, quoteId);
  }

  @Post('orders')
  @ApiOperation({ summary: 'Place an order from a reviewed quote' })
  @ApiBody({ type: PlaceOrderDto })
  async placeOrder(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Query() query: Record<string, unknown>,
    @Body() body: PlaceOrderDto,
  ): Promise<CheckoutOperationResponse> {
    this.rejectQuery(query);
    const result = await this.checkoutService.placeOrder(request, response, body);
    this.checkoutService.refreshContextCookie(request, response);
    response.status(result.httpStatus ?? HttpStatus.CREATED);
    return { message: result.message, data: result.data };
  }

  @Get('account/orders/:orderId')
  @ApiOperation({ summary: 'Read one order receipt for its authenticated account owner' })
  getAccountOrderDetails(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('orderId', new ParseUUIDPipe()) orderId: string,
    @Query() query: Record<string, unknown>,
  ): Promise<CheckoutOperationResponse> {
    this.rejectReadInput(request, query);
    return this.checkoutService.getAccountOrderDetails(request, response, orderId);
  }

  @Get('checkout/orders/:orderId')
  @ApiOperation({ summary: 'Read an order receipt in its original checkout browser context' })
  getCheckoutOrderDetails(
    @Req() request: Request,
    @Param('orderId', new ParseUUIDPipe()) orderId: string,
    @Query() query: Record<string, unknown>,
  ): Promise<CheckoutOperationResponse> {
    this.rejectReadInput(request, query);
    return this.checkoutService.getCheckoutOrderDetails(request, orderId);
  }

  @Post('orders/track')
  @ApiOperation({ summary: 'Read order tracking in its originating browser context' })
  @ApiBody({ type: TrackOrderDto })
  async trackOrder(
    @Req() request: Request,
    @Query() query: Record<string, unknown>,
    @Body() body: TrackOrderDto,
  ): Promise<CheckoutOperationResponse> {
    this.rejectQuery(query);
    return this.checkoutService.trackOrder(request, body);
  }

  private rejectQuery(query: Record<string, unknown>): void {
    if (Object.keys(query).length > 0) throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
  }

  private rejectReadInput(request: Request, query: Record<string, unknown>): void {
    if ((request.body !== undefined && request.body !== null) || Object.keys(query).length > 0) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    }
  }
}
