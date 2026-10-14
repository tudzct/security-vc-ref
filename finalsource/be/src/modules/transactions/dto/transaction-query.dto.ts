import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TransactionQueryDto {
  @ApiProperty({ enum: ['All', 'Revenue', 'Expense'] })
  type!: 'All' | 'Revenue' | 'Expense';

  @ApiPropertyOptional({ default: 10, minimum: 1, type: Number })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit = 10;

  @ApiPropertyOptional({ default: 0, minimum: 0, type: Number })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;
}
