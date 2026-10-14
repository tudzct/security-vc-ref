import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/, { message: 'bank_name must not be blank' }) @MaxLength(255) readonly bank_name!: string;
  @ApiPropertyOptional({ maxLength: 64 }) @IsOptional() @IsString() @MaxLength(64) readonly account_type?: string;
  @ApiPropertyOptional({ maxLength: 255 }) @IsOptional() @IsString() @MaxLength(255) readonly branch_name?: string;
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/, { message: 'account_number_full must not be blank' }) @MaxLength(255) readonly account_number_full!: string;
  @ApiProperty({ minimum: 0 }) @IsNumber() @Min(0) readonly balance!: number;
}
