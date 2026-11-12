import { Controller, Get, HttpCode, HttpStatus, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { FilterOptionsQueryDto, ProductQueryDto } from './dto/product-query.dto';
import { ProductDetailQueryDto, ProductSlugParamDto } from './dto/product-detail.dto';

@ApiTags('Catalog')
@Controller('v1')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('catalog/filters')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List public catalog filter options' })
  @ApiResponse({ status: 200, description: 'Catalog filters retrieved' })
  filters(@Query() _query: FilterOptionsQueryDto) {
    return this.catalogService.getFilterOptions();
  }

  @Get('products')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Browse, search, filter, sort, and page published products' })
  @ApiResponse({ status: 200, description: 'Products retrieved' })
  products(@Query() query: ProductQueryDto) {
    return this.catalogService.getProducts(query);
  }

  @Get('products/:slug')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'View a published product and its selectable configurations' })
  @ApiResponse({ status: 200, description: 'Product details retrieved' })
  @ApiResponse({ status: 400, description: 'Invalid product-detail path or query' })
  @ApiResponse({ status: 404, description: 'Product or configuration is unavailable' })
  @ApiResponse({ status: 503, description: 'Catalog temporarily unavailable' })
  productDetail(@Param() params: ProductSlugParamDto, @Query() query: ProductDetailQueryDto): Promise<unknown> {
    return this.catalogService.getProductDetail(params.slug, query.variant);
  }
}
