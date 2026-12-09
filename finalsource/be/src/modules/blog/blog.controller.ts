import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { BlogArticlesQueryDto } from './dto/blog-articles-query.dto';
import { BlogService } from './blog.service';

@ApiTags('blog')
@Controller('v1/blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get('metadata')
  @ApiOperation({ summary: 'Get published blog metadata and latest articles' })
  @ApiOkResponse({ description: 'Blog metadata retrieved.' })
  metadata(@Query() query: Record<string, unknown>) {
    return this.blog.metadata(query);
  }

  @Get('articles')
  @ApiOperation({ summary: 'Search and page through published blog articles' })
  @ApiQuery({ name: 'q', required: false, description: 'Literal substring in article title or excerpt (maximum 100 Unicode code points).' })
  @ApiQuery({ name: 'category', required: false, description: 'Published category slug.' })
  @ApiQuery({ name: 'tag', required: false, description: 'Published tag slug.' })
  @ApiQuery({ name: 'sort', required: false, enum: ['newest', 'oldest', 'popular'] })
  @ApiQuery({ name: 'page', required: false, description: 'Decimal page number from 1 to 1000000.' })
  @ApiOkResponse({ description: 'Blog articles retrieved.' })
  list(@Query() query: BlogArticlesQueryDto) {
    return this.blog.list(query);
  }

  @Get('articles/:slug')
  @ApiOperation({ summary: 'Get one published blog article by slug' })
  @ApiParam({ name: 'slug', description: 'Lowercase alphanumeric words separated by single hyphens.' })
  @ApiOkResponse({ description: 'Blog article retrieved.' })
  article(@Param('slug') slug: string, @Query() query: Record<string, unknown>) {
    return this.blog.article(slug, query);
  }
}
