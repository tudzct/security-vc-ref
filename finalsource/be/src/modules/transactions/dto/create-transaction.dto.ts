import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsISO8601, IsNumber, IsOptional, IsPositive, IsString, Matches, Max, MaxLength } from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty() @IsInt() @IsPositive() @Max(4294967295) readonly accountId!: number;
  @ApiProperty({ format: 'date-time' }) @IsOptional() @IsISO8601({ strict: true }) readonly transactionDate?: string;
  @ApiPropertyOptional({ description: 'Legacy alias for transactionDate' }) @IsOptional() @IsISO8601({ strict: true }) readonly 'transaction Date'?: string;
  @ApiProperty({ enum: ['Revenue', 'Expense'] }) @IsIn(['Revenue', 'Expense']) readonly type!: 'Revenue' | 'Expense';
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/) @MaxLength(255) readonly itemDescription!: string;
  @ApiProperty() @IsInt() @IsPositive() @Max(4294967295) readonly category_id!: number;
  @ApiProperty({ exclusiveMinimum: true, minimum: 0 }) @IsNumber({ maxDecimalPlaces: 4 }) @IsPositive() readonly amount!: number;
  @ApiPropertyOptional({ maxLength: 255 }) @IsOptional() @IsString() @MaxLength(255) readonly shopName?: string;
  @ApiPropertyOptional({ maxLength: 100 }) @IsOptional() @IsString() @MaxLength(100) readonly paymentMethod?: string;
  @ApiPropertyOptional({ default: 'Complete', maxLength: 32 }) @IsOptional() @IsString() @MaxLength(32) readonly status?: string;
}

@Injectable()
export class CreateTransactionPipe implements PipeTransform<unknown, CreateTransactionDto> {
  transform(value: unknown): CreateTransactionDto {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Invalid or missing transaction data');
    const dto = plainToInstance(CreateTransactionDto, value);
    if (validateSync(dto).length) throw new BadRequestException('Invalid or missing transaction data');
    return dto;
  }
}
