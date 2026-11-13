import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Post, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CartService } from './cart.service';
import { AddCartItemDto, EmptyCartQueryDto, ReplaceCartDto } from './dto/cart.dto';

const cookieName = 'clicon_cart';
const cartLifetimeMs = 7 * 24 * 60 * 60 * 1000;

@ApiTags('Cart')
@Controller('v1/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the current browser cart' })
  @ApiResponse({ status: 200, description: 'Cart retrieved' })
  getCart(@Headers('cookie') cookie: string | undefined, @Query() _query: EmptyCartQueryDto) {
    return this.cartService.getCart(readCookie(cookie));
  }

  @Post('items')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add one selected product configuration to the browser cart' })
  @ApiResponse({ status: 200, description: 'Item added to cart' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 404, description: 'Variant unavailable' })
  @ApiResponse({ status: 409, description: 'Quantity, cart limit, or revision conflict' })
  async addItem(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: AddCartItemDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.cartService.addItem(readCookie(cookie), body);
    if (result.browserToken) writeCookie(response, result.browserToken);
    return { message: result.message, data: result.data };
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atomically replace saved browser-cart quantities and removals' })
  @ApiResponse({ status: 200, description: 'Cart updated' })
  @ApiResponse({ status: 400, description: 'Invalid complete cart update' })
  @ApiResponse({ status: 404, description: 'Retained variant unavailable' })
  @ApiResponse({ status: 409, description: 'Quantity or revision conflict' })
  async replaceCart(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: ReplaceCartDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.cartService.replaceCart(readCookie(cookie), body);
    if (result.browserToken) writeCookie(response, result.browserToken);
    return { message: result.message, data: result.data };
  }
}

function readCookie(header: string | undefined): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === cookieName) return decodeURIComponent(value.join('='));
  }
  return null;
}
function writeCookie(response: Response, token: string): void {
  response.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: cartLifetimeMs,
  });
}
