import { BadRequestException, Body, Controller, Get, Post, Put, Req, Res } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { CartService } from './cart.service';

@Controller('v1/cart')
export class CartController {
  constructor(private readonly carts: CartService) {}
  private identity(req: Request, res: Response, extend: boolean): string {
    const cookie = req.headers.cookie?.split(';').map((x) => x.trim()).find((x) => x.startsWith('clicon_cart='))?.slice('clicon_cart='.length);
    const token = cookie && /^[a-f0-9]{64}$/.test(cookie) ? cookie : randomBytes(32).toString('hex');
    if (!cookie || token !== cookie || extend) res.cookie('clicon_cart', token, { httpOnly: true, sameSite: 'lax', secure: req.secure || req.get('x-forwarded-proto') === 'https', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.setHeader('Cache-Control', 'no-store');
    return token;
  }
  private query(req: Request): void {
    if (new URL(req.originalUrl, 'http://local').search) throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
  }
  private origin(req: Request): void {
    const origin = req.get('origin');
    const site = req.get('sec-fetch-site');
    if (site === 'cross-site' || (origin && origin !== `${req.protocol}://${req.get('host')}`)) throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
  }
  @Get()
  async read(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<object> {
    this.query(req);
    const cart = await this.carts.read(this.identity(req, res, false));
    return { message: 'Cart retrieved.', data: { cart } };
  }
  @Post('items')
  async add(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown): Promise<object> {
    this.query(req); this.origin(req);
    const input = this.carts.validate(body, 'add');
    const token = this.identity(req, res, false);
    const cart = await this.carts.mutate(token, input, 'add');
    res.cookie('clicon_cart', token, { httpOnly: true, sameSite: 'lax', secure: req.secure || req.get('x-forwarded-proto') === 'https', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return { message: 'Added to cart.', data: { cart } };
  }
  @Put()
  async replace(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown): Promise<object> {
    this.query(req); this.origin(req);
    const input = this.carts.validate(body, 'replace');
    const token = this.identity(req, res, false);
    const cart = await this.carts.mutate(token, input, 'replace');
    res.cookie('clicon_cart', token, { httpOnly: true, sameSite: 'lax', secure: req.secure || req.get('x-forwarded-proto') === 'https', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return { message: 'Cart updated.', data: { cart } };
  }
}
