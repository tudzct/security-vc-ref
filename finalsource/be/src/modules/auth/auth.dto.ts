import { IsBoolean, IsEmail, IsString, IsUUID, Length, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class RegisterDto {
  @IsString() @Length(2, 100) fullName!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Matches(/^(?=.{8,}$)/u) password!: string;
  @IsString() confirmPassword!: string;
  @IsBoolean() acceptTerms!: boolean;
}
export class VerifyEmailDto {
  @IsUUID() registrationId!: string;
  @IsString() @Matches(/^[0-9]{6}$/) code!: string;
}
export class ResendVerificationDto { @IsUUID() registrationId!: string; }

export class LoginDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Matches(/^(?=.{8,}$)/u) password!: string;
}

export class ForgotPasswordDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
}

export class ResetPasswordDto {
  @IsString() @Length(1, 512) recoveryCode!: string;
  @IsString() @Matches(/^(?=.{8,}$)/u) password!: string;
  @IsString() confirmPassword!: string;
}
