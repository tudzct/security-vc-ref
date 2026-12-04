import { Transform } from 'class-transformer';
import { IsEmail, IsString, IsUUID, ValidateBy, type ValidationArguments } from 'class-validator';

function codePointLength(minimum: number, maximum: number): PropertyDecorator {
  return ValidateBy({
    name: 'codePointLength',
    constraints: [minimum, maximum],
    validator: {
      validate(value: unknown, args?: ValidationArguments): boolean {
        if (typeof value !== 'string' || !args) return false;
        const [min, max] = args.constraints as [number, number];
        const length = Array.from(value).length;
        return length >= min && length <= max;
      },
      defaultMessage(args?: ValidationArguments): string {
        const [min, max] = (args?.constraints ?? [0, 0]) as [number, number];
        return 'must contain between ' + min + ' and ' + max + ' Unicode code points';
      },
    },
  });
}

function nullableMessage(): PropertyDecorator {
  return ValidateBy({
    name: 'nullableMessage',
    validator: {
      validate(value: unknown): boolean {
        if (value === null) return true;
        if (typeof value !== 'string') return false;
        const length = Array.from(value).length;
        return length >= 1 && length <= 2000;
      },
      defaultMessage(): string {
        return 'must be null or contain at most 2000 Unicode code points';
      },
    },
  });
}

export class CreateSupportRequestDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsUUID()
  submissionId!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString()
  @IsEmail()
  @codePointLength(1, 254)
  email!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @codePointLength(3, 150)
  subject!: string;

  @Transform(({ value }) => typeof value === 'string' ? (value.trim() || null) : value)
  @nullableMessage()
  message!: string | null;
}
