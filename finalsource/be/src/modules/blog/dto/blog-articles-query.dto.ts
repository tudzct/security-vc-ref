import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class BlogArticlesQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }): unknown => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  })
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  @Matches(SLUG_PATTERN)
  category?: string;

  @IsOptional()
  @IsString()
  @Matches(SLUG_PATTERN)
  tag?: string;

  @IsOptional()
  @IsString()
  @IsIn(['newest', 'oldest', 'popular'])
  sort?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d+$/)
  page?: string;
}
