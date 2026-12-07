import { IsString, Validate, ValidatorConstraint, type ValidationArguments, type ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'currentPasswordSize', async: false })
class CurrentPasswordSize implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.length > 0 && Buffer.byteLength(value, 'utf8') <= 72;
  }

  defaultMessage(): string {
    return 'Current password is required and must be no more than 72 UTF-8 bytes.';
  }
}

@ValidatorConstraint({ name: 'newPasswordSize', async: false })
class NewPasswordSize implements ValidatorConstraintInterface {
  validate(value: unknown, args?: ValidationArguments): boolean {
    const request = args?.object as { currentPassword?: unknown } | undefined;
    if (typeof value === 'string' && typeof request?.currentPassword === 'string'
      && request.currentPassword.length > 0 && value === request.currentPassword) return false;
    return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
  }

  defaultMessage(args?: ValidationArguments): string {
    const request = args?.object as { currentPassword?: unknown } | undefined;
    if (typeof args?.value === 'string' && typeof request?.currentPassword === 'string'
      && request.currentPassword.length > 0 && args.value === request.currentPassword) return 'Choose a different new password.';
    return 'New password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
  }
}

@ValidatorConstraint({ name: 'changePasswordsMatch', async: false })
class ChangePasswordsMatch implements ValidatorConstraintInterface {
  validate(value: unknown, args?: ValidationArguments): boolean {
    const request = args?.object as { currentPassword?: unknown; newPassword?: unknown } | undefined;
    if (typeof value === 'string' && typeof request?.currentPassword === 'string'
      && request.currentPassword.length > 0 && value === request.currentPassword && value === request.newPassword) return true;
    return typeof value === 'string'
      && Array.from(value).length >= 8
      && Buffer.byteLength(value, 'utf8') <= 72
      && value === request?.newPassword;
  }

  defaultMessage(): string {
    return 'Passwords must match and meet the new-password length requirements.';
  }
}

export class ChangePasswordDto {
  @IsString({ message: 'Current password is required.' })
  @Validate(CurrentPasswordSize)
  currentPassword!: string;

  @IsString({ message: 'New password is required.' })
  @Validate(NewPasswordSize)
  newPassword!: string;

  @IsString({ message: 'Confirm password is required.' })
  @Validate(ChangePasswordsMatch)
  confirmPassword!: string;
}
