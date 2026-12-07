import { Transform, Type } from 'class-transformer';
import { IsDefined, IsEmail, IsInt, IsString, Matches, Max, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

const trimValue = (value: unknown): unknown => typeof value === 'string' ? value.trim() : value;
const trimValueOrNull = (value: unknown): unknown => typeof value === 'string' ? value.trim() || null : value;
const normalizeEmail = (value: unknown): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value;

export class SavedAddressValueDto {
  @Transform(({ value }) => trimValue(value))
  @IsDefined() @IsString() @MaxLength(100)
  firstName!: string;

  @Transform(({ value }) => trimValue(value))
  @IsDefined() @IsString() @MaxLength(100)
  lastName!: string;

  @Transform(({ value }) => trimValueOrNull(value))
  @IsDefined() @ValidateIf((_object, value: unknown) => value !== null) @IsString() @MaxLength(100)
  company!: string | null;

  @Transform(({ value }) => trimValue(value))
  @IsDefined() @IsString() @MaxLength(200)
  addressLine!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  countryCode!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  regionCode!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  cityCode!: string;

  @IsDefined() @Matches(/^[0-9]{5}$/)
  postalCode!: string;

  @Transform(({ value }) => normalizeEmail(value))
  @IsDefined() @IsEmail() @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trimValue(value))
  @IsDefined() @Matches(/^\+[1-9][0-9]{7,14}$/)
  phone!: string;
}

export class SaveAddressDto {
  @IsDefined() @IsInt() @Min(0) @Max(4_294_967_294)
  expectedRevision!: number;

  @IsDefined() @ValidateNested() @Type(() => SavedAddressValueDto)
  address!: SavedAddressValueDto;
}
