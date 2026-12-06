import { BadRequestException, Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { CatalogQueryDto } from './dto/catalog-query.dto';

@ApiTags('catalog')
@Controller('v1')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('catalog/filters')
  @ApiOperation({ summary: 'Get available product catalog filters' })
  getFilterOptions(@Query() query: Record<string, unknown>) {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return this.catalogService.getFilterOptions();
  }

  @Get('products')
  @ApiOperation({ summary: 'Browse, search and filter published products' })
  getProducts(@Query() query: CatalogQueryDto) {
    return this.catalogService.getProducts(query);
  }

  @Get('products/:slug')
  @ApiOperation({ summary: 'Get published product details and variants' })
  getProductDetails(@Param('slug') slug: string, @Query() query: Record<string, unknown>) {
    return this.catalogService.getProductDetails(slug, query);
  }
}
