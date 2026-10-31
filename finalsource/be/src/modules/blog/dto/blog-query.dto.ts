import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

const trimBlankToUndefined = ({ value }: { value: unknown }): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const blogSorts = ['newest', 'oldest', 'popular'] as const;
export type BlogSort = (typeof blogSorts)[number];

export class BlogQueryDto {
  @IsOptional() @Transform(trimBlankToUndefined) @IsString() @MaxLength(100) readonly q?: string;
  @IsOptional() @Transform(trimBlankToUndefined) @IsString() @MaxLength(100) @Matches(slugPattern) readonly category?: string;
  @IsOptional() @Transform(trimBlankToUndefined) @IsString() @MaxLength(100) @Matches(slugPattern) readonly tag?: string;
  @IsOptional() @Transform(trimBlankToUndefined) @IsIn(blogSorts) readonly sort: BlogSort = 'popular';
  @IsOptional() @Transform(({ value }) => Number(value)) @IsInt() @Min(1) @Max(1_000_000) readonly page = 1;
}

export class BlogSlugDto {
  @IsString() @MaxLength(160) @Matches(slugPattern) readonly slug!: string;
}
