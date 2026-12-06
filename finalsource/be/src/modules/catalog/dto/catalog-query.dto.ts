import { Transform } from 'class-transformer';
import { IsArray, IsIn, IsOptional, IsString, Matches } from 'class-validator';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const integerPattern = /^(0|[1-9]\d*)$/;

export class CatalogQueryDto {
  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  @Matches(slugPattern)
  category?: string;

  @IsOptional()
  @Transform(({ value }) => value === undefined ? [] : Array.isArray(value) ? value : [value])
  @IsArray()
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  brand?: string[];

  @IsOptional()
  @Transform(({ value }) => value === undefined ? [] : Array.isArray(value) ? value : [value])
  @IsArray()
  @IsString({ each: true })
  @Matches(slugPattern, { each: true })
  tag?: string[];

  @IsOptional()
  @IsString()
  @Matches(integerPattern)
  minPrice?: string;

  @IsOptional()
  @IsString()
  @Matches(integerPattern)
  maxPrice?: string;

  @IsOptional()
  @IsString()
  @IsIn(['5'])
  rating?: string;

  @IsOptional()
  @IsString()
  @IsIn(['popular', 'price_asc', 'price_desc', 'newest'])
  sort?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[1-9]\d*$/)
  page?: string;
}
