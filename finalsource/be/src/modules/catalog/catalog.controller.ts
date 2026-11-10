import { Controller, Get, Param, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { catalogError } from './catalog-error';
import { ProductQueryDto } from './dto/product-query.dto';
import { ProductDetailQueryDto, ProductSlugDto } from './dto/product-detail.dto';
import { ProductDetailService } from './product-detail.service';

@Controller('v1/catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('filters')
  getFilters(@Query() query: Record<string, unknown>) {
    const keys = Object.keys(query);
    if (keys.length > 0) throw catalogError.validation(Object.fromEntries(keys.map((key) => [key, ['This query parameter is not supported.']])));
    return this.catalog.getFilters();
  }
}

@Controller('v1/products')
export class ProductsController {
  constructor(private readonly catalog: CatalogService, private readonly details: ProductDetailService) {}

  @Get()
  getProducts(@Query() query: ProductQueryDto) {
    return this.catalog.getProducts(query);
  }

  @Get(':slug')
  getProductDetail(@Param() params: ProductSlugDto, @Query() query: ProductDetailQueryDto) {
    return this.details.getProductDetail(params.slug, query.variant);
  }
}
