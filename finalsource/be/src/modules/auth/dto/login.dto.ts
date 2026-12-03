import { IsEmail, IsString, MaxLength, MinLength, Validate } from 'class-validator';
import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { Transform } from 'class-transformer';

@ValidatorConstraint({ name: 'passwordBytes' })
class PasswordBytes implements ValidatorConstraintInterface {
  validate(value: unknown): boolean { return typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= 72; }
  defaultMessage(): string { return 'Password must be at most 72 UTF-8 bytes.'; }
}
export class LoginDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value) @IsString() @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(8) @Validate(PasswordBytes) password!: string;
}
