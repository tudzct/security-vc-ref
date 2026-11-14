import { Transform, Type } from 'class-transformer';
import { IsDefined, IsEmail, IsInt, IsString, Matches, MaxLength, Min, ValidateBy, ValidateIf, ValidateNested } from 'class-validator';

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

export class ProfileLocationDto {
  @IsDefined()
  @IsString()
  @Matches(/^US$/, { message: 'Country is not supported.' })
  countryCode!: string;

  @IsDefined()
  @IsString()
  @Matches(/^CA$/, { message: 'State is not supported.' })
  regionCode!: string;

  @IsDefined()
  @IsString()
  @Matches(/^\d{5}$/, { message: 'Zip code must contain exactly five digits.' })
  postalCode!: string;
}

export class UpdateProfileDto {
  @IsDefined()
  @IsInt()
  @Min(0)
  expectedRevision!: number;

  @IsDefined()
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @codePointLength(2, 100, 'Full name')
  fullName!: string;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @codePointLength(1, 100, 'Display name')
  displayName!: string | null;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  @Matches(/^[A-Za-z0-9_]{3,30}$/, { message: 'Username must contain 3 to 30 letters, numbers, or underscores.' })
  username!: string | null;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({}, { message: 'Secondary email must be a valid email address.' })
  @MaxLength(254)
  secondaryEmail!: string | null;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  @Matches(/^\+[1-9]\d{7,14}$/, { message: 'Phone number must use international format.' })
  phone!: string | null;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @ValidateNested()
  @Type(() => ProfileLocationDto)
  location!: ProfileLocationDto | null;
}
