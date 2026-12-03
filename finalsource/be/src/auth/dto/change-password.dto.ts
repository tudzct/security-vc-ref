import { IsString, Validate, ValidatorConstraint, type ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'currentPasswordBytes', async: false })
class CurrentPasswordBytes implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.length > 0 && Buffer.byteLength(value, 'utf8') <= 72;
  }
}

@ValidatorConstraint({ name: 'newPasswordBounds', async: false })
class NewPasswordBounds implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
  }
}

export class ChangePasswordDto {
  @IsString()
  @Validate(CurrentPasswordBytes, { message: 'Enter a current password no longer than 72 UTF-8 bytes.' })
  currentPassword!: string;

  @IsString()
  @Validate(NewPasswordBounds, { message: 'Use at least 8 characters and no more than 72 UTF-8 bytes.' })
  newPassword!: string;

  @IsString()
  @Validate(NewPasswordBounds, { message: 'Confirmation must be at least 8 characters and no more than 72 UTF-8 bytes.' })
  confirmPassword!: string;
}
