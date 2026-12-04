import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsString, MaxLength, MinLength, Validate, ValidateBy, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'passwordLength', async: false })
class PasswordLengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    return Array.from(value).length >= 8 && new TextEncoder().encode(value).byteLength <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
  }
}

@ValidatorConstraint({ name: 'passwordsMatch', async: false })
class PasswordsMatchConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args?: { object?: object }): boolean {
    const request = args?.object as { password?: unknown } | undefined;
    return typeof value === 'string' && value === request?.password;
  }

  defaultMessage(): string {
    return 'Passwords do not match.';
  }
}

export class RegisterDto {
  @Transform((params: { value: unknown }): unknown => (typeof params.value === 'string' ? params.value.trim() : params.value))
  @IsString({ message: 'Name is required.' })
  @MinLength(2, { message: 'Name must be at least 2 characters.' })
  @MaxLength(100, { message: 'Name must be at most 100 characters.' })
  fullName!: string;

  @Transform((params: { value: unknown }): unknown => (typeof params.value === 'string' ? params.value.trim().toLowerCase() : params.value))
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254, { message: 'Email must be at most 254 characters.' })
  email!: string;

  @IsString({ message: 'Password is required.' })
  @Validate(PasswordLengthConstraint)
  password!: string;

  @IsString({ message: 'Confirm password is required.' })
  @Validate(PasswordsMatchConstraint)
  confirmPassword!: string;

  @IsBoolean({ message: 'Terms acceptance must be true.' })
  @ValidateBy({ name: 'termsAccepted', validator: { validate: (value: unknown) => value === true, defaultMessage: () => 'You must accept the terms to continue.' } })
  acceptTerms!: boolean;
}
