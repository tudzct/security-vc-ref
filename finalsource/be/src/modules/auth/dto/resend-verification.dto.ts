import { IsUUID } from 'class-validator';

export class ResendVerificationDto {
  @IsUUID('4', { message: 'Registration ID must be a UUID.' })
  registrationId!: string;
}
