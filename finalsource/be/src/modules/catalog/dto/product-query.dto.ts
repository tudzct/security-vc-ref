import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const unsignedInteger = /^\d+$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toArray(value: unknown): unknown {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value : [value];
}

export class ProductQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  q?: string;

  @IsOptional()
  @IsString()
  @Matches(slugPattern)
  category?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => toArray(value))
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  brand?: string[];

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => toArray(value))
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  tag?: string[];

  @IsOptional()
  @IsString()
  @Matches(unsignedInteger)
  minPrice?: string;

  @IsOptional()
  @IsString()
  @Matches(unsignedInteger)
  maxPrice?: string;

  @IsOptional()
  @IsString()
  @IsIn(['5'])
  rating?: '5';

  @IsOptional()
  @IsString()
  @IsIn(['popular', 'price_asc', 'price_desc', 'newest'])
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'newest';

  @IsOptional()
  @IsString()
  @Matches(unsignedInteger)
  page?: string;
}

export class FilterOptionsQueryDto {}
