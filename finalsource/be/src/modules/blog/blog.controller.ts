import { Controller, Get, HttpCode, HttpStatus, Param, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { parseBlogListQuery, rejectQuery, validateBlogSlug } from './blog-query';
import { BlogService } from './blog.service';

@ApiTags('Blog')
@Controller('v1/blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get('metadata')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get public blog metadata and sidebar content' })
  @ApiResponse({ status: 200, description: 'Blog metadata retrieved' })
  metadata(@Req() request: Request) {
    rejectQuery(request.originalUrl);
    return this.blog.metadata();
  }

  @Get('articles')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Browse published blog articles' })
  @ApiResponse({ status: 200, description: 'Blog articles retrieved' })
  @ApiResponse({ status: 400, description: 'Invalid filters' })
  list(@Req() request: Request) {
    return this.blog.list(parseBlogListQuery(request.originalUrl));
  }

  @Get('articles/:slug')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read a published blog article' })
  @ApiResponse({ status: 200, description: 'Blog article retrieved' })
  @ApiResponse({ status: 404, description: 'Article not found' })
  detail(@Param('slug') slug: string, @Req() request: Request) {
    rejectQuery(request.originalUrl);
    validateBlogSlug(slug);
    return this.blog.detail(slug);
  }
}
