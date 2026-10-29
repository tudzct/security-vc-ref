import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, IsUUID, Matches, MaxLength, Min } from 'class-validator';

export class BrowsingHistoryQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MaxLength(100)
  readonly q?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  readonly date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  readonly revision?: number;
}

export class BrowsingHistoryPreferenceDto {
  @IsBoolean()
  readonly enabled!: boolean;
}

export class RecordProductViewDto {
  @IsUUID()
  readonly productId!: string;
}
