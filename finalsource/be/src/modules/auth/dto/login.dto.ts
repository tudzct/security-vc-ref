import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, Validate, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'loginPasswordLength', async: false })
class LoginPasswordLengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string'
      && Array.from(value).length >= 8
      && new TextEncoder().encode(value).byteLength <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
  }
}

export class LoginDto {
  @Transform((params: { value: unknown }): unknown => (typeof params.value === 'string' ? params.value.trim().toLowerCase() : params.value))
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254, { message: 'Email must be at most 254 characters.' })
  email!: string;

  @IsString({ message: 'Password is required.' })
  @Validate(LoginPasswordLengthConstraint)
  password!: string;
}
