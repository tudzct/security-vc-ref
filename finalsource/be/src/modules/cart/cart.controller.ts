import { BadRequestException, Body, Controller, Get, Post, Put, Query, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { CartService, type CartOperationResponse } from './cart.service';

@ApiTags('cart')
@Controller('v1/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current browser cart' })
  getCart(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Query() query: Record<string, unknown>,
  ): Promise<CartOperationResponse> {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return this.cartService.getCart(request, response);
  }

  @Post('items')
  @ApiOperation({ summary: 'Add a product variant to the current browser cart' })
  @ApiBody({ type: AddCartItemDto })
  addItem(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Query() query: Record<string, unknown>,
    @Body() body: AddCartItemDto,
  ): Promise<CartOperationResponse> {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return this.cartService.addItem(request, response, body);
  }

  @Put()
  @ApiOperation({ summary: 'Save the complete desired browser cart' })
  @ApiBody({ type: UpdateCartDto })
  updateCart(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Query() query: Record<string, unknown>,
    @Body() body: UpdateCartDto,
  ): Promise<CartOperationResponse> {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return this.cartService.updateCart(request, response, body);
  }
}
