import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  readonly recoveryCode!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  readonly password!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  readonly confirmPassword!: string;
}
