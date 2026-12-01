import { IsString, Matches, IsUUID } from 'class-validator';
export class VerifyDto {
  @IsUUID() registrationId!: string;
  @IsString() @Matches(/^[0-9]{6}$/) code!: string;
}
