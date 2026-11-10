import { Transform, Type } from 'class-transformer';
import { IsDefined, IsEmail, IsIn, IsInt, IsString, Matches, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

const trim = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() : value;
const trimLowercase = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value;
const nullableTrim = ({ value }: { value: unknown }): unknown => typeof value === 'string' && value.trim() === '' ? null : trim({ value });
const nullableTrimLowercase = ({ value }: { value: unknown }): unknown => typeof value === 'string' && value.trim() === '' ? null : trimLowercase({ value });

export class AccountProfileLocationDto {
  @IsDefined()
  @IsString()
  @IsIn(['US'])
  readonly countryCode!: string;

  @IsDefined()
  @IsString()
  @IsIn(['CA'])
  readonly regionCode!: string;

  @IsDefined()
  @IsString()
  @Matches(/^[0-9]{5}$/)
  readonly postalCode!: string;
}

export class UpdateAccountProfileDto {
  @IsDefined()
  @IsInt()
  @Min(0)
  readonly expectedRevision!: number;

  @IsDefined()
  @Transform(trim)
  @IsString()
  @Matches(/^.{2,100}$/u, { message: 'Full name must contain 2 to 100 characters.' })
  readonly fullName!: string;

  @IsDefined()
  @Transform(nullableTrim)
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  @Matches(/^.{1,100}$/u)
  readonly displayName!: string | null;

  @IsDefined()
  @Transform(nullableTrim)
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  @Matches(/^[A-Za-z0-9_]{3,30}$/)
  readonly username!: string | null;

  @IsDefined()
  @Transform(nullableTrimLowercase)
  @ValidateIf((_object, value) => value !== null)
  @IsEmail()
  @MaxLength(254)
  readonly secondaryEmail!: string | null;

  @IsDefined()
  @Transform(nullableTrim)
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  @Matches(/^\+[1-9][0-9]{7,14}$/)
  readonly phone!: string | null;

  @IsDefined()
  @ValidateIf((_object, value) => value !== null)
  @ValidateNested()
  @Type(() => AccountProfileLocationDto)
  readonly location!: AccountProfileLocationDto | null;
}
