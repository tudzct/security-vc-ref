import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { CatalogService } from './catalog.service';

@Controller('v1')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}
  @Get('catalog/filters') filters(@Req() request: Request): Promise<object> { return this.catalog.filters(new URL(request.originalUrl, 'http://local').searchParams); }
  @Get('products') products(@Req() request: Request): Promise<object> { return this.catalog.products(new URL(request.originalUrl, 'http://local').searchParams); }
}
