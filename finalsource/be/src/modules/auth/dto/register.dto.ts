import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsString, MaxLength, MinLength, Validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'passwordUtf8Length' })
class PasswordUtf8LengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and at most 72 UTF-8 bytes.';
  }
}

@ValidatorConstraint({ name: 'passwordConfirmation' })
class PasswordConfirmationConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args?: ValidationArguments): boolean {
    return typeof value === 'string' && args?.object instanceof RegisterDto && value === args.object.password;
  }

  defaultMessage(): string {
    return 'Passwords do not match.';
  }
}

@ValidatorConstraint({ name: 'acceptedTerms' })
class AcceptedTermsConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return value === true;
  }

  defaultMessage(): string {
    return 'You must accept the terms to continue.';
  }
}

export class RegisterDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  readonly fullName!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail()
  @MaxLength(254)
  readonly email!: string;

  @IsString()
  @Validate(PasswordUtf8LengthConstraint)
  readonly password!: string;

  @IsString()
  @Validate(PasswordConfirmationConstraint)
  readonly confirmPassword!: string;

  @IsBoolean()
  @Validate(AcceptedTermsConstraint)
  readonly acceptTerms!: boolean;
}
