import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { safeMessage } from './session-data';

@Injectable()
export class ChatBodyPipe implements PipeTransform<unknown, string> {
  transform(value: unknown): string {
    if (typeof value !== 'string') throw new BadRequestException(safeMessage);
    // Preserve the decoded submitted string for command hashing; trim only at dispatch.
    return value;
  }
}
export class ChatPageDto {
  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 50 })
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' && /^[1-9]\d{0,2}$/.test(value) ? Number(value) : value)
  @IsInt() @Min(1) @Max(50)
  pageSize = 50;

  @ApiPropertyOptional({ maxLength: 2048 })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString() @MinLength(1) @MaxLength(2048)
  cursor?: string;
}
