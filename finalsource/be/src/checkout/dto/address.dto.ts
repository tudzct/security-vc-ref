import { Transform } from 'class-transformer';
import { IsDefined, IsString, Length, Matches, ValidateIf } from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() : value;

export class AddressDto {
  @IsDefined()
  @Transform(trimString)
  @IsString()
  @Length(1, 100)
  firstName!: string;

  @IsDefined()
  @Transform(trimString)
  @IsString()
  @Length(1, 100)
  lastName!: string;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? (value.trim() || null) : value)
  @IsString()
  @Length(1, 100)
  company!: string | null;

  @IsDefined()
  @Transform(trimString)
  @IsString()
  @Length(1, 200)
  addressLine!: string;

  @IsDefined()
  @IsString()
  @Length(1, 40)
  @Matches(/^[A-Z_]+$/)
  countryCode!: string;

  @IsDefined()
  @IsString()
  @Length(1, 40)
  @Matches(/^[A-Z_]+$/)
  regionCode!: string;

  @IsDefined()
  @IsString()
  @Length(1, 40)
  @Matches(/^[A-Z_]+$/)
  cityCode!: string;

  @IsDefined()
  @IsString()
  @Matches(/^[0-9]{5}$/)
  postalCode!: string;
}
