import { IsOptional, IsString, Matches } from 'class-validator';

export class BrowsingHistoryQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[1-9]\d*$/)
  page?: string;

  @IsOptional()
  @IsString()
  @Matches(/^(0|[1-9]\d*)$/)
  revision?: string;
}
