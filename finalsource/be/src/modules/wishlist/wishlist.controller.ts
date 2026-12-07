import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Put, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { WishlistService, type WishlistOperationResponse } from './wishlist.service';

@ApiTags('wishlist')
@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current browser wishlist' })
  getWishlist(
    @Req() request: Request,
    @Query() query: Record<string, unknown>,
  ): Promise<WishlistOperationResponse> {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return this.wishlistService.getWishlist(request);
  }

  @Put('items/:variantId')
  @ApiOperation({ summary: 'Ensure a product variant is saved to the browser wishlist' })
  saveItem(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('variantId', new ParseUUIDPipe({ version: '4' })) variantId: string,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
  ): Promise<WishlistOperationResponse> {
    this.rejectUnsupportedInputs(query, body);
    return this.wishlistService.saveItem(request, response, variantId);
  }

  @Delete('items/:variantId')
  @ApiOperation({ summary: 'Ensure a product variant is absent from the browser wishlist' })
  removeItem(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('variantId', new ParseUUIDPipe({ version: '4' })) variantId: string,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
  ): Promise<WishlistOperationResponse> {
    this.rejectUnsupportedInputs(query, body);
    return this.wishlistService.removeItem(request, response, variantId);
  }

  private rejectUnsupportedInputs(query: Record<string, unknown>, body: unknown): void {
    if (Object.keys(query).length > 0 || body !== undefined) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
  }
}
