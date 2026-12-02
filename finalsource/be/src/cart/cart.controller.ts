import { Body, Controller, Get, HttpCode, Post, Put, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { UpdateCartDto } from './dto/update-cart.dto';
import { CartService } from './cart.service';

const COOKIE_NAME = 'clicon_cart';
const COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

@Controller('v1/cart')
export class CartController {
  constructor(private readonly carts: CartService) {}

  @Get()
  async getCart(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Query() query: Record<string, unknown>) {
    if (Object.keys(query).length > 0) throw new CatalogApiError(400, 'Please correct the highlighted fields.');
    const token = this.readToken(request);
    const result = await this.carts.getCart(token);
    if (!token) this.setSessionCookie(response, result.browserToken);
    return { message: 'Cart retrieved.', data: { cart: result.cart } };
  }

  @Post('items')
  @HttpCode(200)
  async addItem(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Body() body: AddCartItemDto) {
    const result = await this.carts.addItem(this.readToken(request), body);
    this.setCartCookie(response, result.browserToken);
    return { message: 'Added to cart.', data: { cart: result.cart } };
  }

  @Put()
  @HttpCode(200)
  async updateCart(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Body() body: UpdateCartDto) {
    const result = await this.carts.updateCart(this.readToken(request), body);
    this.setCartCookie(response, result.browserToken);
    return { message: 'Cart updated.', data: { cart: result.cart } };
  }

  private readToken(request: Request): string | undefined {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) return undefined;
    for (const pair of cookieHeader.split(';')) {
      const separator = pair.indexOf('=');
      if (separator < 0 || pair.slice(0, separator).trim() !== COOKIE_NAME) continue;
      const value = pair.slice(separator + 1).trim();
      return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined;
    }
    return undefined;
  }

  private setCartCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Max-Age=${COOKIE_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }

  private setSessionCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }
}
