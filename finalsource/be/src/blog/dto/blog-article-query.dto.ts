import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export type BlogSort = 'newest' | 'oldest' | 'popular';

const allowedKeys = new Set(['q', 'category', 'tag', 'sort', 'page']);

export class BlogArticleQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  @IsIn(['newest', 'oldest', 'popular'])
  sort: BlogSort = 'popular';

  @IsInt()
  @Min(1)
  @Max(1_000_000)
  page = 1;

  static parse(raw: Record<string, unknown>): BlogArticleQueryDto {
    for (const [key, value] of Object.entries(raw)) {
      if (!allowedKeys.has(key) || typeof value !== 'string') throw new Error('invalid-blog-query');
    }
    const query = Object.assign(new BlogArticleQueryDto(), raw);
    if (typeof query.q === 'string') {
      query.q = query.q.trim();
      if ([...(query.q)].length > 100) throw new Error('invalid-blog-query');
      if (!query.q) delete query.q;
    }
    if (query.category !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(query.category)) {
      throw new Error('invalid-blog-query');
    }
    if (query.tag !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(query.tag)) {
      throw new Error('invalid-blog-query');
    }
    if (query.sort !== undefined && !['newest', 'oldest', 'popular'].includes(query.sort)) {
      throw new Error('invalid-blog-query');
    }
    if (raw.page !== undefined) {
      if (typeof raw.page !== 'string' || !/^[1-9][0-9]*$/.test(raw.page)) throw new Error('invalid-blog-query');
      const page = Number(raw.page);
      if (!Number.isSafeInteger(page) || page > 1_000_000) throw new Error('invalid-blog-query');
      query.page = page;
    }
    return query;
  }
}
