import { BadRequestException, Controller, Delete, Get, Param, Put, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { WishlistService } from './wishlist.service';

@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}
  private validate(req: Request, mutation = false): void {
    const body = req.body as unknown;
    const hasBody = body !== undefined && (typeof body !== 'object' || body === null || Array.isArray(body) || Object.keys(body).length > 0);
    const length = req.get('content-length');
    if (new URL(req.originalUrl, 'http://local').search || hasBody || (length && length !== '0') || req.get('transfer-encoding')) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
    if (mutation && (req.get('sec-fetch-site') === 'cross-site' || (req.get('origin') && req.get('origin') !== `${req.protocol}://${req.get('host')}`))) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
  }
  private token(req: Request): string {
    const token = req.get('X-Wishlist-Credential');
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
    return token;
  }
  private id(value: string): string {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new BadRequestException({ code: 'VALIDATION_ERROR' });
    return value.toLowerCase();
  }
  @Get()
  async read(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<object> {
    this.validate(req); res.setHeader('Cache-Control', 'no-store'); res.clearCookie('clicon_wishlist', { path: '/' });
    const token = this.token(req); const wishlist = await this.wishlist.read(token);
    return { message: 'Wishlist retrieved.', data: { wishlist } };
  }
  @Put('items/:variantId')
  async save(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Param('variantId') variantId: string): Promise<object> {
    this.validate(req, true); const id = this.id(variantId); const token = this.token(req);
    res.setHeader('Cache-Control', 'no-store'); res.clearCookie('clicon_wishlist', { path: '/' }); const data = await this.wishlist.mutate(token, id, true);
    return { message: 'Saved to wishlist.', data };
  }
  @Delete('items/:variantId')
  async remove(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Param('variantId') variantId: string): Promise<object> {
    this.validate(req, true); const id = this.id(variantId); const token = this.token(req);
    res.setHeader('Cache-Control', 'no-store'); res.clearCookie('clicon_wishlist', { path: '/' }); const data = await this.wishlist.mutate(token, id, false);
    return { message: 'Removed from wishlist.', data };
  }
}
