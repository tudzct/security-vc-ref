import { BadRequestException, Body, Controller, Get, Param, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CheckoutService } from './checkout.service';
import { TrackingService } from './tracking.service';

@Controller('v1')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService, private readonly tracking: TrackingService) {}
  private identity(req: Request): string {
    const token = req.headers.cookie?.split(';').map((x) => x.trim()).find((x) => x.startsWith('clicon_cart='))?.slice('clicon_cart='.length);
    return token && /^[a-f0-9]{64}$/.test(token) ? token : '';
  }
  private check(req: Request, mutation = false): void {
    if (new URL(req.originalUrl, 'http://local').search) throw new BadRequestException({ code:'VALIDATION_ERROR',message:'Please correct the highlighted fields.' });
    if (mutation) { const origin = req.get('origin'); if (req.get('sec-fetch-site') === 'cross-site' || (origin && origin !== `${req.protocol}://${req.get('host')}`)) throw new BadRequestException({ code:'VALIDATION_ERROR',message:'Please correct the highlighted fields.' }); }
  }
  @Get('checkout/options')
  options(@Req() req: Request, @Res({ passthrough: true }) res: Response) { this.check(req); res.setHeader('Cache-Control','no-store'); return { message:'Checkout options retrieved.',data:this.checkout.options() }; }
  @Post('checkout/quotes')
  async create(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown) { this.check(req,true); const token = this.identity(req); const checkout = await this.checkout.create(token,body); res.setHeader('Cache-Control','no-store'); res.cookie('clicon_cart',token,{ httpOnly:true,sameSite:'lax',secure:req.secure || req.get('x-forwarded-proto') === 'https',path:'/',maxAge:7*24*60*60*1000 }); return { message:'Checkout quote created.',data:{ checkout } }; }
  @Get('checkout/quotes/:quoteId')
  async read(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Param('quoteId') id: string) { this.check(req); res.setHeader('Cache-Control','no-store'); return { message:'Checkout retrieved.',data:{ checkout: await this.checkout.read(this.identity(req),id) } }; }
  @Post('orders')
  async place(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown) { this.check(req,true); const result = await this.checkout.place(this.identity(req),body); res.status(result.created ? 201 : 200); res.setHeader('Cache-Control','no-store'); return { message:'Order placed successfully.',data:{ order:result.order } }; }
  @Post('orders/track')
  async track(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown) { this.check(req); res.status(200); res.setHeader('Cache-Control','no-store'); return { message:'Order tracking retrieved.',data:{ tracking:await this.tracking.lookup(this.identity(req),body) } }; }
}
