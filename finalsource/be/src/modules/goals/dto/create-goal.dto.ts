import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Min } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty({ enum: ['Saving', 'Expense'] })
  @IsIn(['Saving', 'Expense'], { message: 'Please select a goal type.' })
  goal_type!: 'Saving' | 'Expense';

  @ApiPropertyOptional({ type: Number, nullable: true })
  @IsOptional() @IsInt({ message: 'Please select a valid expense category.' }) @Min(1)
  category_id?: number | null;

  @ApiProperty({ example: 80000000 })
  @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 4 }, { message: 'Target amount must be a number with at most four decimal places.' })
  @Min(0.0001, { message: 'Target amount must be greater than 0.' })
  target_amount!: number;

  @ApiProperty({ example: '2025-05-01', format: 'date' })
  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Please select a valid start date.' })
  start_date!: string;

  @ApiProperty({ example: '2025-12-31', format: 'date' })
  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Please select a valid end date.' })
  end_date!: string;
}
