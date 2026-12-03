import { Body, Controller, Delete, Get, HttpCode, Param, Put, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { WishlistVariantParamDto } from './dto/wishlist-variant-param.dto';
import { WishlistService } from './wishlist.service';

const COOKIE_NAME = 'clicon_wishlist';
const COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlists: WishlistService) {}

  @Get()
  @HttpCode(200)
  async getWishlist(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
  ): Promise<{ message: string; data: { wishlist: Awaited<ReturnType<WishlistService['getWishlist']>>['wishlist'] } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.wishlists.getWishlist(this.readToken(request));
    if (result.browserToken) this.setSessionCookie(response, result.browserToken);
    return { message: 'Wishlist retrieved.', data: { wishlist: result.wishlist } };
  }

  @Put('items/:variantId')
  @HttpCode(200)
  async saveVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
    @Param() params: WishlistVariantParamDto,
  ): Promise<{ message: string; data: { variantId: string; saved: true; itemCount: number } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.wishlists.saveVariant(this.readToken(request), params.variantId);
    this.setPersistentCookie(response, result.browserToken);
    return { message: 'Saved to wishlist.', data: { variantId: params.variantId, saved: true, itemCount: result.itemCount } };
  }

  @Delete('items/:variantId')
  @HttpCode(200)
  async removeVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
    @Param() params: WishlistVariantParamDto,
  ): Promise<{ message: string; data: { variantId: string; saved: false; itemCount: number } }> {
    this.assertEmptyRequest(request, body, query);
    const result = await this.wishlists.removeVariant(this.readToken(request), params.variantId);
    this.setPersistentCookie(response, result.browserToken);
    return { message: 'Removed from wishlist.', data: { variantId: params.variantId, saved: false, itemCount: result.itemCount } };
  }

  private readToken(request: Request): string | undefined {
    const header = request.headers.cookie;
    if (!header) return undefined;
    for (const pair of header.split(';')) {
      const separator = pair.indexOf('=');
      if (separator < 0 || pair.slice(0, separator).trim() !== COOKIE_NAME) continue;
      const value = pair.slice(separator + 1).trim();
      return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined;
    }
    return undefined;
  }

  private assertEmptyRequest(request: Request, body: unknown, query: Record<string, unknown>): void {
    const bodyLength = Number(request.headers['content-length'] ?? '0');
    const chunkedBody = typeof request.headers['transfer-encoding'] === 'string';
    const nonEmptyBody = typeof body === 'object' && body !== null && Object.keys(body).length > 0;
    if (Object.keys(query).length > 0 || bodyLength > 0 || chunkedBody || nonEmptyBody) {
      throw new CatalogApiError(400, 'Please correct the highlighted fields.');
    }
  }

  private setPersistentCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Max-Age=${COOKIE_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }

  private setSessionCookie(response: Response, token: string): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax${secure}`);
  }
}
