import { IsBoolean, IsDateString, IsNumberString, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class BrowsingHistoryQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  readonly q?: string;

  @IsOptional()
  @IsString()
  @IsDateString({ strict: true, strictSeparator: true })
  readonly date?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  readonly page?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  readonly revision?: string;
}

export class BrowsingHistoryPreferenceDto {
  @IsBoolean()
  readonly enabled!: boolean;
}

export class RecordBrowsingHistoryViewDto {
  @IsUUID()
  readonly productId!: string;
}
