import { Body, Controller, Delete, Get, Headers, Param, Put, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { WishlistService } from './wishlist.service';
import { WishlistTokenService } from './wishlist-token.service';
import { wishlistError } from './wishlist-error';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@ApiTags('wishlist')
@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlist: WishlistService, private readonly tokens: WishlistTokenService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current browser wishlist' })
  async getWishlist(@Headers('cookie') cookie: string | undefined, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.wishlist.getWishlist(context.tokenHash);
  }

  @Put('items/:variantId')
  @ApiOperation({ summary: 'Ensure one selected variant is saved' })
  async save(@Headers('cookie') cookie: string | undefined, @Param('variantId') variantId: string, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.validateVariantId(variantId);
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.wishlist.save(context.tokenHash, variantId);
  }

  @Delete('items/:variantId')
  @ApiOperation({ summary: 'Ensure one selected variant is absent' })
  async remove(@Headers('cookie') cookie: string | undefined, @Param('variantId') variantId: string, @Body() body: unknown, @Query() query: Record<string, unknown>, @Res({ passthrough: true }) response: Response) {
    this.validateVariantId(variantId);
    this.rejectUnsupported(body, query);
    const context = this.context(cookie);
    if (context.cookieHeader) response.setHeader('Set-Cookie', context.cookieHeader);
    return this.wishlist.remove(context.tokenHash, variantId);
  }

  private validateVariantId(variantId: string): void {
    if (!uuidPattern.test(variantId)) throw wishlistError.validation({ variantId: ['Variant ID must be a UUID.'] });
  }

  private rejectUnsupported(body: unknown, query: Record<string, unknown>): void {
    const errors: Record<string, string[]> = {};
    if (body !== undefined && body !== null && (typeof body !== 'object' || Object.keys(body).length > 0)) errors.body = ['Request body is not accepted.'];
    if (Object.keys(query).length > 0) errors.query = ['Query parameters are not accepted.'];
    if (Object.keys(errors).length > 0) throw wishlistError.validation(errors);
  }

  private context(cookie: string | undefined): { tokenHash: string; cookieHeader?: string } {
    const cookieValue = this.tokens.readCookie(cookie);
    const verified = this.tokens.verify(cookieValue);
    if (verified && cookieValue) return { tokenHash: verified.tokenHash };
    const issued = this.tokens.issue();
    return { tokenHash: issued.tokenHash, cookieHeader: this.tokens.cookieHeader(issued.cookieValue) };
  }
}
