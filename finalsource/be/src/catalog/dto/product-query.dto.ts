import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_QUERY_FIELDS = new Set(['q', 'category', 'brand', 'tag', 'minPrice', 'maxPrice', 'rating', 'sort', 'page']);

export type ProductSort = 'popular' | 'price_asc' | 'price_desc' | 'newest';

export class ProductQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  @Matches(SLUG_PATTERN)
  category?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(SLUG_PATTERN, { each: true })
  brand?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(SLUG_PATTERN, { each: true })
  tag?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  minPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  maxPrice?: number;

  @IsOptional()
  @IsIn(['5'])
  rating?: '5';

  @IsOptional()
  @IsIn(['popular', 'price_asc', 'price_desc', 'newest'])
  sort: ProductSort = 'popular';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  page = 1;

  static parse(rawQuery: Record<string, unknown>): ProductQueryDto {
    for (const key of Object.keys(rawQuery)) {
      if (!ALLOWED_QUERY_FIELDS.has(key)) throw new Error('unknown-query-field');
    }

    const query = new ProductQueryDto();
    if ('q' in rawQuery) {
      const value = ProductQueryDto.scalar(rawQuery.q);
      const normalized = value.trim();
      if (Array.from(normalized).length > 100) throw new Error('invalid-q');
      if (normalized) query.q = normalized;
    }
    if ('category' in rawQuery) query.category = ProductQueryDto.slug(ProductQueryDto.scalar(rawQuery.category));
    if ('brand' in rawQuery) query.brand = ProductQueryDto.slugs(rawQuery.brand);
    if ('tag' in rawQuery) query.tag = ProductQueryDto.slugs(rawQuery.tag);
    if ('minPrice' in rawQuery) query.minPrice = ProductQueryDto.integer(rawQuery.minPrice, 100_000_000);
    if ('maxPrice' in rawQuery) query.maxPrice = ProductQueryDto.integer(rawQuery.maxPrice, 100_000_000);
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) throw new Error('invalid-price-range');
    if ('rating' in rawQuery) {
      const rating = ProductQueryDto.scalar(rawQuery.rating);
      if (rating !== '5') throw new Error('invalid-rating');
      query.rating = '5';
    }
    if ('sort' in rawQuery) {
      const sort = ProductQueryDto.scalar(rawQuery.sort);
      if (!['popular', 'price_asc', 'price_desc', 'newest'].includes(sort)) throw new Error('invalid-sort');
      query.sort = sort as ProductSort;
    }
    if ('page' in rawQuery) query.page = ProductQueryDto.integer(rawQuery.page, 1_000_000, 1);
    return query;
  }

  private static scalar(value: unknown): string {
    if (typeof value !== 'string') throw new Error('invalid-scalar');
    return value;
  }

  private static integer(value: unknown, max: number, min = 0): number {
    const text = ProductQueryDto.scalar(value);
    if (!/^\d+$/.test(text)) throw new Error('invalid-integer');
    const number = Number(text);
    if (!Number.isSafeInteger(number) || number < min || number > max) throw new Error('out-of-range-integer');
    return number;
  }

  private static slug(value: string): string {
    if (value.length > 80 || !SLUG_PATTERN.test(value)) throw new Error('invalid-slug');
    return value;
  }

  private static slugs(value: unknown): string[] {
    const entries = Array.isArray(value) ? value : [value];
    if (!entries.every((entry): entry is string => typeof entry === 'string')) throw new Error('invalid-slug-list');
    if (entries.some((entry) => entry.length > 80 || !SLUG_PATTERN.test(entry))) throw new Error('invalid-slug');
    const unique = [...new Set(entries)];
    if (unique.length > 20) throw new Error('too-many-slugs');
    return unique;
  }
}
