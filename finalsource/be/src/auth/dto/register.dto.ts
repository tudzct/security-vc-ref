import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsString, Length, MaxLength, Validate } from 'class-validator';
import { PasswordBytes } from './validators';
export class RegisterDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @Length(2, 100) fullName!: string;
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Validate(PasswordBytes) password!: string;
  @IsString() confirmPassword!: string;
  @IsBoolean() acceptTerms!: boolean;
}
