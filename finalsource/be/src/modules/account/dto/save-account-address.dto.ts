import { Transform, Type } from 'class-transformer';
import { IsDefined, IsEmail, IsInt, IsString, Matches, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

const trim = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() : value;
const trimLowercase = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value;
const nullableTrim = ({ value }: { value: unknown }): unknown => typeof value === 'string' && value.trim() === '' ? null : trim({ value });

export class SavedAddressDto {
  @IsDefined() @Transform(trim) @IsString() @Matches(/^.{1,100}$/u, { message: 'First name must contain 1 to 100 characters.' }) readonly firstName!: string;
  @IsDefined() @Transform(trim) @IsString() @Matches(/^.{1,100}$/u, { message: 'Last name must contain 1 to 100 characters.' }) readonly lastName!: string;
  @IsDefined() @Transform(nullableTrim) @ValidateIf((_object, value) => value !== null) @IsString() @Matches(/^.{1,100}$/u, { message: 'Company must contain 1 to 100 characters.' }) readonly company!: string | null;
  @IsDefined() @Transform(trim) @IsString() @Matches(/^.{1,200}$/u, { message: 'Address must contain 1 to 200 characters.' }) readonly addressLine!: string;
  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly countryCode!: string;
  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly regionCode!: string;
  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly cityCode!: string;
  @IsDefined() @IsString() @Matches(/^[0-9]{5}$/, { message: 'Postal code must contain exactly five digits.' }) readonly postalCode!: string;
  @IsDefined() @Transform(trimLowercase) @IsEmail({}, { message: 'Enter a valid email address.' }) @MaxLength(254) readonly email!: string;
  @IsDefined() @Transform(trim) @IsString() @Matches(/^\+[1-9][0-9]{7,14}$/, { message: 'Enter a phone number as + followed by 8 to 15 digits.' }) readonly phone!: string;
}

export class SaveAccountAddressDto {
  @IsDefined() @IsInt() @Min(0) readonly expectedRevision!: number;
  @IsDefined() @ValidateNested() @Type(() => SavedAddressDto) readonly address!: SavedAddressDto;
}
