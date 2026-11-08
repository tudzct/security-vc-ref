import { IsString, IsUUID, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsUUID()
  readonly registrationId!: string;

  @IsString()
  @Matches(/^[0-9]{6}$/)
  readonly code!: string;
}
