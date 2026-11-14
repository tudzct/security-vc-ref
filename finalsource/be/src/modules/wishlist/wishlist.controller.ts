import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { EmptyWishlistInputDto } from './dto/wishlist.dto';
import { WishlistService } from './wishlist.service';

const cookieName = 'clicon_wishlist';
const wishlistLifetimeMs = 7 * 24 * 60 * 60 * 1000;

@ApiTags('Wishlist')
@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the current browser wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist retrieved' })
  getWishlist(@Headers('cookie') cookie: string | undefined, @Query() _query: EmptyWishlistInputDto) {
    return this.wishlistService.getWishlist(readCookie(cookie));
  }

  @Put('items/:variantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ensure a product configuration is saved' })
  async saveItem(
    @Headers('cookie') cookie: string | undefined,
    @Param('variantId', new ParseUUIDPipe()) variantId: string,
    @Body() _body: EmptyWishlistInputDto,
    @Query() _query: EmptyWishlistInputDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.wishlistService.saveItem(readCookie(cookie), variantId);
    writeCookie(response, result.browserToken);
    return { message: result.message, data: result.data };
  }

  @Delete('items/:variantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ensure a product configuration is removed' })
  async removeItem(
    @Headers('cookie') cookie: string | undefined,
    @Param('variantId', new ParseUUIDPipe()) variantId: string,
    @Body() _body: EmptyWishlistInputDto,
    @Query() _query: EmptyWishlistInputDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.wishlistService.removeItem(readCookie(cookie), variantId);
    writeCookie(response, result.browserToken);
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
    maxAge: wishlistLifetimeMs,
  });
}
