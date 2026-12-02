import { Controller, Get, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { validate } from 'class-validator';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { CatalogService } from './catalog.service';
import { ProductQueryDto } from './dto/product-query.dto';

@ApiTags('catalog')
@Controller('v1')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('catalog/filters')
  @ApiOperation({ summary: 'Load published catalog filter options' })
  async getFilters(): Promise<{ message: string; data: Awaited<ReturnType<CatalogService['getFilterOptions']>> }> {
    return { message: 'Catalog filters retrieved.', data: await this.catalog.getFilterOptions() };
  }

  @Get('products')
  @ApiOperation({ summary: 'Search and filter published products' })
  async getProducts(@Req() request: Request): Promise<{ message: string; data: Awaited<ReturnType<CatalogService['findProducts']>> }> {
    const rawQuery: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(request.query)) rawQuery[key] = value;
    let query: ProductQueryDto;
    try {
      query = ProductQueryDto.parse(rawQuery);
      if ((await validate(query)).length > 0) throw new Error('invalid-query');
    } catch {
      throw new CatalogApiError(400, 'Please correct the highlighted fields.');
    }
    return { message: 'Products retrieved.', data: await this.catalog.findProducts(query) };
  }
}
