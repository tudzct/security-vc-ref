import { IsUUID, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsUUID()
  readonly registrationId!: string;

  @Matches(/^[0-9]{6}$/)
  readonly code!: string;
}
