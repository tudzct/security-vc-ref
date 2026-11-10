import { Transform, type TransformFnParams } from 'class-transformer';
import { IsBoolean, IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @Transform(({ value }: TransformFnParams): unknown => (typeof value === 'string' ? value.trim() : value as unknown))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  readonly fullName!: string;

  @Transform(({ value }: TransformFnParams): unknown => (typeof value === 'string' ? value.trim().toLowerCase() : value as unknown))
  @IsEmail()
  @MaxLength(254)
  readonly email!: string;

  @IsString()
  readonly password!: string;

  @IsString()
  readonly confirmPassword!: string;

  @IsBoolean()
  readonly acceptTerms!: boolean;
}
