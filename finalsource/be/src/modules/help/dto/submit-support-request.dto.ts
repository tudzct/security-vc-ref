import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';

export class SubmitSupportRequestDto {
  @IsUUID()
  readonly submissionId!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail()
  readonly email!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  readonly subject!: string;

  @Transform(({ value }: { value: unknown }) => value === null ? null : typeof value === 'string' ? value.trim() : value)
  @IsOptional()
  @IsString()
  readonly message!: string | null;
}
