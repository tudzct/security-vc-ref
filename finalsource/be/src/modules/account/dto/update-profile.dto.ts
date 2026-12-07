import { Transform, Type } from 'class-transformer';
import { IsDefined, IsEmail, IsIn, IsInt, IsOptional, IsString, Matches, Min, ValidateNested, registerDecorator } from 'class-validator';
import type { ValidationArguments, ValidationOptions } from 'class-validator';

function IsProvided(validationOptions?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isProvided',
      target: target.constructor,
      propertyName: propertyKey.toString(),
      options: validationOptions,
      validator: {
        validate(_value: unknown, args: ValidationArguments): boolean {
          return Object.prototype.hasOwnProperty.call(args.object, args.property);
        },
      },
    });
  };
}

function IsCodePointLength(minimum: number, maximum: number, validationOptions?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isCodePointLength',
      target: target.constructor,
      propertyName: propertyKey.toString(),
      constraints: [minimum, maximum],
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          if (value === null || value === undefined) return true;
          if (typeof value !== 'string') return false;
          const [min, max] = args.constraints as [number, number];
          const length = Array.from(value).length;
          return length >= min && length <= max;
        },
      },
    });
  };
}

const trimRequired = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() : value;
const trimOptional = ({ value }: { value: unknown }): unknown => typeof value === 'string' ? value.trim() || null : value;

export class ProfileLocationDto {
  @IsDefined({ message: 'countryCode is required.' })
  @IsProvided({ message: 'countryCode is required.' })
  @IsString()
  @IsIn(['US'])
  countryCode!: string;

  @IsDefined({ message: 'regionCode is required.' })
  @IsProvided({ message: 'regionCode is required.' })
  @IsString()
  @IsIn(['CA'])
  regionCode!: string;

  @IsDefined({ message: 'postalCode is required.' })
  @IsProvided({ message: 'postalCode is required.' })
  @IsString()
  @Matches(/^\d{5}$/, { message: 'postalCode must be five ASCII digits.' })
  postalCode!: string;
}

export class UpdateProfileDto {
  @IsProvided({ message: 'expectedRevision is required.' })
  @IsInt({ message: 'expectedRevision must be a JSON integer.' })
  @Min(0)
  expectedRevision!: number;

  @IsProvided({ message: 'fullName is required.' })
  @Transform(trimRequired)
  @IsString()
  @IsCodePointLength(2, 100, { message: 'fullName must be 2–100 characters.' })
  fullName!: string;

  @IsProvided({ message: 'displayName is required.' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @IsCodePointLength(1, 100, { message: 'displayName must be 1–100 characters.' })
  displayName!: string | null;

  @IsProvided({ message: 'username is required.' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z0-9_]{3,30}$/, { message: 'username must be 3–30 ASCII letters, digits, or underscores.' })
  username!: string | null;

  @IsProvided({ message: 'secondaryEmail is required.' })
  @Transform(trimOptional)
  @IsOptional()
  @IsEmail()
  @IsString()
  @IsCodePointLength(1, 254, { message: 'secondaryEmail must be at most 254 characters.' })
  secondaryEmail!: string | null;

  @IsProvided({ message: 'phone is required.' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9][0-9]{7,14}$/, { message: 'phone must use + and 8–15 ASCII digits.' })
  phone!: string | null;

  @IsProvided({ message: 'location is required.' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ProfileLocationDto)
  location!: ProfileLocationDto | null;
}
