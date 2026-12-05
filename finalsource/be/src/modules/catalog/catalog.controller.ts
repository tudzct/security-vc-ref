import { Controller, Get, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { CatalogService } from './catalog.service';
import { ProductDetailService } from './product-detail.service';

@Controller('v1')
export class CatalogController {
  constructor(private readonly catalog: CatalogService, private readonly details: ProductDetailService) {}
  @Get('catalog/filters') filters(@Req() request: Request): Promise<object> { return this.catalog.filters(new URL(request.originalUrl, 'http://local').searchParams); }
  @Get('products') products(@Req() request: Request): Promise<object> { return this.catalog.products(new URL(request.originalUrl, 'http://local').searchParams); }
  @Get('products/:slug') product(@Param('slug') slug: string, @Req() request: Request): Promise<object> { return this.details.detail(slug, new URL(request.originalUrl, 'http://local').searchParams); }
}
