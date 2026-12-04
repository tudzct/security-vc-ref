import { IsString, IsUUID, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsUUID('4', { message: 'Registration ID must be a UUID.' })
  registrationId!: string;

  @IsString({ message: 'Verification code is required.' })
  @Matches(/^[0-9]{6}$/, { message: 'Verification code must contain six digits.' })
  code!: string;
}
