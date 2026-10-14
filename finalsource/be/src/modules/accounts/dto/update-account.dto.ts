import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class UpdateAccountDto {
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/, { message: 'bank_name must not be blank' }) @MaxLength(255) readonly bank_name!: string;
  @ApiProperty({ maxLength: 64 }) @IsString() @Matches(/\S/, { message: 'account_type must not be blank' }) @MaxLength(64) readonly account_type!: string;
  @ApiProperty({ maxLength: 255 }) @IsString() @MaxLength(255) readonly branch_name!: string;
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/, { message: 'account_number_full must not be blank' }) @MaxLength(255) readonly account_number_full!: string;
  @ApiProperty({ maxLength: 4 }) @IsString() @MaxLength(4) readonly account_number_last_4!: string;
  @ApiProperty({ minimum: 0, maximum: 999999999999999.9 }) @IsNumber() @Min(0) @Max(999999999999999.9) readonly balance!: number;
}
