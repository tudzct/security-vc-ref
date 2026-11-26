import { Transform } from 'class-transformer';
import { IsDefined, IsEmail, IsString, IsUUID, Length, MaxLength, ValidateIf } from 'class-validator';

function normalizeEmail({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim().toLocaleLowerCase('en-US') : value;
}

function trimText({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function normalizeMessage({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export class CreateSupportRequestDto {
  @IsDefined()
  @IsUUID()
  readonly submissionId!: string;

  @IsDefined()
  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(254)
  readonly email!: string;

  @IsDefined()
  @Transform(trimText)
  @IsString()
  @Length(3, 150)
  readonly subject!: string;

  @IsDefined()
  @Transform(normalizeMessage)
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  @Length(1, 2000)
  readonly message!: string | null;
}
