import { Type } from 'class-transformer';
import { IsDefined, IsEmail, IsInt, IsString, Matches, Max, Min, ValidateIf, ValidateNested } from 'class-validator';

const MAX_REVISION = 4_294_967_295;

export class SavedAddressFieldsDto {
  @IsDefined() @IsString()
  firstName!: string;

  @IsDefined() @IsString()
  lastName!: string;

  @ValidateIf((value: SavedAddressFieldsDto) => value.company !== null)
  @IsDefined() @IsString()
  company!: string | null;

  @IsDefined() @IsString()
  addressLine!: string;

  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/)
  countryCode!: string;

  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/)
  regionCode!: string;

  @IsDefined() @IsString() @Matches(/^[A-Z_]{1,40}$/)
  cityCode!: string;

  @IsDefined() @IsString() @Matches(/^[0-9]{5}$/)
  postalCode!: string;

  @IsDefined() @IsString() @IsEmail()
  email!: string;

  @IsDefined() @IsString() @Matches(/^\+[1-9][0-9]{7,14}$/)
  phone!: string;
}

export class SaveAddressRequestDto {
  @IsDefined() @IsInt() @Min(0) @Max(MAX_REVISION)
  expectedRevision!: number;

  @IsDefined() @ValidateNested() @Type(() => SavedAddressFieldsDto)
  address!: SavedAddressFieldsDto;
}
