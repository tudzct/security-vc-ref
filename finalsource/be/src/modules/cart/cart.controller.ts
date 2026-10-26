import { Body, Controller, Get, Headers, Post, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CartService } from './cart.service';
import { CartTokenService } from './cart-token.service';
import { cartError } from './cart-error';
import { AddCartItemDto, ReplaceCartDto } from './dto/cart.dto';

@ApiTags('cart')
@Controller('v1/cart')
export class CartController {
  constructor(private readonly carts: CartService, private readonly tokens: CartTokenService) {}

  @Get() @ApiOperation({ summary: 'Read the current browser cart' })
  async getCart(@Headers('cookie') cookie: string | undefined, @Query() query: Record<string, string>, @Res({ passthrough: true }) response: Response) {
    if (Object.keys(query).length > 0) throw cartError.validation({ query: ['Query parameters are not accepted.'] });
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.carts.getCart(context.tokenHash);
  }

  @Post('items') @ApiOperation({ summary: 'Add one selected variant to the browser cart' })
  async addItem(@Headers('cookie') cookie: string | undefined, @Body() body: AddCartItemDto, @Res({ passthrough: true }) response: Response) {
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.carts.addItem(context.tokenHash, body);
  }

  @Put() @ApiOperation({ summary: 'Atomically replace saved cart quantities and removals' })
  async replaceCart(@Headers('cookie') cookie: string | undefined, @Body() body: ReplaceCartDto, @Res({ passthrough: true }) response: Response) {
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.carts.replaceCart(context.tokenHash, body);
  }

  private context(cookie: string | undefined): { tokenHash: string; cookieHeader?: string } {
    const cookieValue = this.tokens.readCookie(cookie);
    const verified = this.tokens.verify(cookieValue);
    if (verified && cookieValue) return { tokenHash: verified.tokenHash, cookieHeader: this.tokens.cookieHeader(cookieValue) };
    const issued = this.tokens.issue();
    return { tokenHash: issued.tokenHash, cookieHeader: this.tokens.cookieHeader(issued.cookieValue) };
  }
}
