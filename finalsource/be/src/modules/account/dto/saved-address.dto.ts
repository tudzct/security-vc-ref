import { Transform, Type } from 'class-transformer';
import {
  IsDefined,
  IsEmail,
  IsIn,
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateBy,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import type { SavedAddressType } from '../entities/customer-saved-address.entity';

const maximumRevision = 4_294_967_295;
const addressTypes = ['billing', 'shipping'] as const;

function normalized(options?: { lowercase?: boolean; nullableBlank?: boolean }) {
  return Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (options?.nullableBlank && trimmed === '') return null;
    return options?.lowercase ? trimmed.toLowerCase() : trimmed;
  });
}

function codePointLength(minimum: number, maximum: number, label: string) {
  return ValidateBy({
    name: 'codePointLength',
    constraints: [minimum, maximum],
    validator: {
      validate: (value: unknown) => typeof value === 'string' && [...value].length >= minimum && [...value].length <= maximum,
      defaultMessage: () => `${label} must contain ${minimum} to ${maximum} characters.`,
    },
  });
}

export class AddressTypeParamsDto {
  @IsString()
  @IsIn(addressTypes, { message: 'Address type must be billing or shipping.' })
  readonly type!: SavedAddressType;
}

export class SavedAddressDto {
  @IsDefined() @normalized() @IsString() @codePointLength(1, 100, 'First name')
  readonly firstName!: string;

  @IsDefined() @normalized() @IsString() @codePointLength(1, 100, 'Last name')
  readonly lastName!: string;

  @IsDefined() @normalized({ nullableBlank: true }) @ValidateIf((_object, value: unknown) => value !== null)
  @IsString() @codePointLength(1, 100, 'Company')
  readonly company!: string | null;

  @IsDefined() @normalized() @IsString() @codePointLength(1, 200, 'Address')
  readonly addressLine!: string;

  @IsDefined() @normalized() @IsString() @Matches(/^[A-Z_]{1,40}$/, { message: 'Country must be an uppercase location code.' })
  readonly countryCode!: string;

  @IsDefined() @normalized() @IsString() @Matches(/^[A-Z_]{1,40}$/, { message: 'Region must be an uppercase location code.' })
  readonly regionCode!: string;

  @IsDefined() @normalized() @IsString() @Matches(/^[A-Z_]{1,40}$/, { message: 'City must be an uppercase location code.' })
  readonly cityCode!: string;

  @IsDefined() @normalized() @IsString() @Matches(/^[0-9]{5}$/, { message: 'Postal code must contain exactly five digits.' })
  readonly postalCode!: string;

  @IsDefined() @normalized({ lowercase: true }) @IsEmail({}, { message: 'Email must be valid.' }) @MaxLength(254)
  readonly email!: string;

  @IsDefined() @normalized() @IsString() @Matches(/^\+[1-9][0-9]{7,14}$/, { message: 'Phone must use international format.' })
  readonly phone!: string;
}

export class SaveAddressDto {
  @IsDefined() @IsInt() @Min(0) @Max(maximumRevision)
  readonly expectedRevision!: number;

  @IsDefined() @ValidateNested() @Type(() => SavedAddressDto)
  readonly address!: SavedAddressDto;
}
