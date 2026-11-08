import { IsUUID } from 'class-validator';

export class ResendVerificationDto {
  @IsUUID()
  readonly registrationId!: string;
}
