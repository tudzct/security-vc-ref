import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { blogValidationError } from './blog-api.error';
import { BlogArticleQueryDto } from './dto/blog-article-query.dto';
import { BlogService } from './blog.service';

@ApiTags('blog')
@Controller('v1/blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get('metadata')
  @ApiOperation({ summary: 'Load published blog metadata and sidebar content' })
  async getMetadata(@Req() request: Request): Promise<{ message: string; data: Awaited<ReturnType<BlogService['getMetadata']>> }> {
    if (Object.keys(request.query ?? {}).length > 0) throw blogValidationError();
    return { message: 'Blog metadata retrieved.', data: await this.blog.getMetadata() };
  }

  @Get('articles')
  @ApiOperation({ summary: 'Search and filter published blog articles' })
  async getArticles(@Req() request: Request): Promise<{ message: string; data: Awaited<ReturnType<BlogService['findArticles']>> }> {
    let query: BlogArticleQueryDto;
    try {
      const rawQuery: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(request.query ?? {})) rawQuery[key] = value;
      query = BlogArticleQueryDto.parse(rawQuery);
    } catch {
      throw blogValidationError();
    }
    return { message: 'Blog articles retrieved.', data: await this.blog.findArticles(query) };
  }

  @Get('articles/:slug')
  @ApiOperation({ summary: 'Read one published blog article by slug' })
  async getArticle(
    @Param('slug') slug: string,
    @Req() request: Request,
  ): Promise<{ message: string; data: Awaited<ReturnType<BlogService['getArticle']>> }> {
    if (Object.keys(request.query ?? {}).length > 0 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) {
      throw blogValidationError();
    }
    return { message: 'Blog article retrieved.', data: await this.blog.getArticle(slug) };
  }
}
