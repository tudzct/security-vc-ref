import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ParticipantsQueryDto {
  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 50 })
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' && /^[1-9]\d{0,2}$/.test(value) ? Number(value) : value)
  @IsInt() @Min(1) @Max(50)
  pageSize = 50;

  @ApiPropertyOptional({ maxLength: 2048 })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString() @MinLength(1) @MaxLength(2048)
  cursor?: string;
}
