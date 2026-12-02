import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { ProductDetailsService } from './product-details.service';

const VALIDATION_ERROR = 'Please correct the highlighted fields.';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@ApiTags('catalog')
@Controller('v1/products')
export class ProductDetailsController {
  constructor(private readonly details: ProductDetailsService) {}

  @Get(':slug')
  @ApiOperation({ summary: 'Load one published product and its selected configuration' })
  async getDetails(
    @Param('slug') slug: string,
    @Req() request: Request,
  ): Promise<{ message: string; data: Awaited<ReturnType<ProductDetailsService['getDetails']>> }> {
    if (slug.length < 1 || slug.length > 160 || !SLUG_PATTERN.test(slug)) {
      throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    const rawQuery: Record<string, unknown> = Object.fromEntries(Object.entries(request.query));
    if (Object.keys(rawQuery).some((key) => key !== 'variant')) {
      throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    const rawVariant = rawQuery.variant;
    if (Array.isArray(rawVariant) || (rawVariant !== undefined && typeof rawVariant !== 'string')) {
      throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    if (typeof rawVariant === 'string' && !UUID_PATTERN.test(rawVariant)) {
      throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    const variantId = typeof rawVariant === 'string' ? rawVariant : undefined;
    return {
      message: 'Product details retrieved.',
      data: await this.details.getDetails(slug, variantId),
    };
  }
}
