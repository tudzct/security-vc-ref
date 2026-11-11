import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { FilterOptionsQueryDto, ProductQueryDto } from './dto/product-query.dto';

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
}
