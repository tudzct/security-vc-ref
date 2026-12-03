import { IsString, IsUUID, Matches } from 'class-validator';

export class RegistrationIdDto {
  @IsUUID() readonly registrationId!: string;
}

export class VerifyEmailDto extends RegistrationIdDto {
  @IsString() @Matches(/^[0-9]{6}$/) readonly code!: string;
}
