import { Transform } from 'class-transformer';
import { IsEmail, IsString, IsUUID, Length, MaxLength, ValidateIf } from 'class-validator';

export class CreateSupportRequestDto {
  @IsUUID(undefined, { message: 'Submission ID must be a valid UUID.' })
  readonly submissionId!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({}, { message: 'Email address must be valid.' })
  @MaxLength(254, { message: 'Email address must contain at most 254 characters.' })
  readonly email!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Subject must be text.' })
  @Length(3, 150, { message: 'Subject must contain between 3 and 150 characters.' })
  readonly subject!: string;

  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  })
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString({ message: 'Message must be text or null.' })
  @Length(1, 2000, { message: 'Message must contain between 1 and 2000 characters.' })
  readonly message!: string | null;
}
