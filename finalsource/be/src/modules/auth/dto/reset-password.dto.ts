import { IsNotEmpty, IsString, Validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'resetPasswordUtf8Length' })
class ResetPasswordUtf8LengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and at most 72 UTF-8 bytes.';
  }
}

@ValidatorConstraint({ name: 'resetPasswordConfirmation' })
class ResetPasswordConfirmationConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args?: ValidationArguments): boolean {
    return typeof value === 'string' && args?.object instanceof ResetPasswordDto && value === args.object.password;
  }

  defaultMessage(): string {
    return 'Passwords do not match.';
  }
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  readonly recoveryCode!: string;

  @IsString()
  @Validate(ResetPasswordUtf8LengthConstraint)
  readonly password!: string;

  @IsString()
  @Validate(ResetPasswordConfirmationConstraint)
  readonly confirmPassword!: string;
}
