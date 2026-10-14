import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';

export class ExpenseBreakdownQueryDto {
  @ApiProperty({ example: '2026-10', pattern: '^[0-9]{4}-(0[1-9]|1[0-2])$' })
  @Matches(/^(?!0000)[0-9]{4}-(0[1-9]|1[0-2])$/, { message: 'month must be a valid YYYY-MM calendar month' })
  month!: string;
}
