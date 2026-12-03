import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, registerDecorator, type ValidationArguments } from 'class-validator';

function PasswordPolicy(): PropertyDecorator {
  return (target, key) => registerDecorator({ name: 'recoveryPassword', target: target.constructor, propertyName: String(key), validator: {
    validate(value: unknown): boolean { return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72; },
    defaultMessage(): string { return 'Password must have at least 8 characters and at most 72 UTF-8 bytes.'; },
  } });
}
function Matches(): PropertyDecorator {
  return (target, key) => registerDecorator({ name: 'matchesRecoveryPassword', target: target.constructor, propertyName: String(key), validator: {
    validate(value: unknown, args: ValidationArguments): boolean { return typeof value === 'string' && value === (args.object as ResetPasswordDto).password; },
    defaultMessage(): string { return 'Passwords do not match.'; },
  } });
}
export class ForgotPasswordDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString() @MaxLength(254) @IsEmail() email!: string;
}
export class ResetPasswordDto {
  @IsString() @IsNotEmpty() recoveryCode!: string;
  @IsString() @PasswordPolicy() password!: string;
  @IsString() @Matches() confirmPassword!: string;
}
