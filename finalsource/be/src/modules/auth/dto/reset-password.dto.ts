import { IsString, MinLength, Validate, ValidatorConstraint, type ValidationArguments, type ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'recoveryPasswordsMatch', async: false })
class RecoveryPasswordsMatch implements ValidatorConstraintInterface {
  validate(value: unknown, args?: ValidationArguments): boolean {
    const request = args?.object as { password?: unknown } | undefined;
    return typeof value === 'string' && value === request?.password;
  }

  defaultMessage(): string {
    return 'Passwords do not match.';
  }
}

@ValidatorConstraint({ name: 'recoveryPasswordLength', async: false })
class RecoveryPasswordLength implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 8 && new TextEncoder().encode(value).byteLength <= 72;
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
  }
}

export class ResetPasswordDto {
  @IsString({ message: 'Recovery code is required.' })
  @MinLength(1, { message: 'Recovery code is required.' })
  recoveryCode!: string;

  @IsString({ message: 'Password is required.' })
  @Validate(RecoveryPasswordLength)
  password!: string;

  @IsString({ message: 'Confirm password is required.' })
  @Validate(RecoveryPasswordsMatch)
  confirmPassword!: string;
}
