import { Transform, Type, type TransformFnParams } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
  type ValidationArguments,
} from 'class-validator';
import { ProfileLocationDto } from './profile-location.dto';

@ValidatorConstraint({ name: 'unicodeCodePointLength', async: false })
class UnicodeCodePointLength implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    if (typeof value !== 'string') return false;
    const [minimum, maximum] = args.constraints as [number, number];
    const length = Array.from(value.trim()).length;
    return length >= minimum && length <= maximum;
  }

  defaultMessage(args: ValidationArguments): string {
    const [minimum, maximum] = args.constraints as [number, number];
    return `Text must contain ${minimum} to ${maximum} Unicode characters.`;
  }
}

export class UpdateAccountProfileDto {
  @IsInt()
  @Min(0)
  @Max(4294967295)
  expectedRevision!: number;

  @IsString()
  @Validate(UnicodeCodePointLength, [2, 100])
  @MaxLength(400)
  fullName!: string;

  @IsOptional()
  @IsString()
  @Validate(UnicodeCodePointLength, [1, 100])
  @MaxLength(400)
  displayName!: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z0-9_]{3,30}$/)
  username!: string | null;

  @IsOptional()
  @Transform(({ value }: TransformFnParams): unknown => {
    const input: unknown = value;
    return typeof input === 'string' ? input.trim().toLowerCase() : input;
  })
  @IsEmail()
  @MaxLength(254)
  secondaryEmail!: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9][0-9]{7,14}$/)
  phone!: string | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ProfileLocationDto)
  location!: ProfileLocationDto | null;
}
