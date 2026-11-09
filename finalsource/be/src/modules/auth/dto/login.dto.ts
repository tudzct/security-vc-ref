import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, Validate, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'loginPasswordUtf8Length' })
class LoginPasswordUtf8LengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and at most 72 UTF-8 bytes.';
  }
}

export class LoginDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254, { message: 'Enter a valid email address.' })
  readonly email!: string;

  @IsString()
  @Validate(LoginPasswordUtf8LengthConstraint)
  readonly password!: string;
}
