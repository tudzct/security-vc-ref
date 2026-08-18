import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  readonly fullName!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(254)
  readonly email!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  readonly password!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  readonly confirmPassword!: string;
}
