import { Controller, Get, Param, Query } from '@nestjs/common';
import type { Request } from 'express';
import { Req } from '@nestjs/common';
import { BlogService } from './blog.service';
import { BlogQueryDto, BlogSlugDto } from './dto/blog-query.dto';
import { blogError } from './blog-error';

@Controller('v1/blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get('metadata')
  metadata(@Query() query: Record<string, unknown>) {
    this.rejectUnexpected(query);
    return this.blog.getMetadata();
  }

  @Get('articles')
  articles(@Query() query: BlogQueryDto, @Req() request: Request) {
    this.rejectDuplicateKeys(request.originalUrl);
    return this.blog.getArticles(query);
  }

  @Get('articles/:slug')
  article(@Param() params: BlogSlugDto, @Query() query: Record<string, unknown>) {
    this.rejectUnexpected(query);
    return this.blog.getArticle(params.slug);
  }

  private rejectUnexpected(query: Record<string, unknown>): void {
    const keys = Object.keys(query);
    if (keys.length > 0) throw blogError.validation(Object.fromEntries(keys.map((key) => [key, ['This query parameter is not supported.']])));
  }

  private rejectDuplicateKeys(url: string): void {
    const params = new URL(url, 'http://local.invalid').searchParams;
    const allowed = new Set(['q', 'category', 'tag', 'sort', 'page']);
    const errors: Record<string, string[]> = {};
    for (const key of new Set(params.keys())) {
      if (!allowed.has(key)) errors[key] = ['This query parameter is not supported.'];
      else if (params.getAll(key).length !== 1) errors[key] = ['Provide this query parameter only once.'];
    }
    if (Object.keys(errors).length > 0) throw blogError.validation(errors);
  }
}
