import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, Equals, IsArray, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const toTrimmed = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() : value;
const toDistinctList = ({ value }: { value: unknown }): unknown => {
  const values = Array.isArray(value) ? value : [value];
  if (!values.every((item) => typeof item === 'string')) return value;
  return [...new Set(values.map((item) => item.trim()))];
};

export type ProductSort = 'popular' | 'price_asc' | 'price_desc' | 'newest';

export class ProductQueryDto {
  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @MaxLength(100)
  readonly q?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Matches(slugPattern)
  readonly category?: string;

  @IsOptional()
  @Transform(toDistinctList)
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  readonly brand?: string[];

  @IsOptional()
  @Transform(toDistinctList)
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  readonly tag?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  readonly minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  readonly maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Equals(5)
  readonly rating?: number;

  @IsOptional()
  @IsIn(['popular', 'price_asc', 'price_desc', 'newest'])
  readonly sort: ProductSort = 'popular';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  readonly page = 1;
}
