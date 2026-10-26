import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength, Validate } from 'class-validator';
import type { ValidationArguments, ValidatorConstraintInterface } from 'class-validator';
import { ValidatorConstraint } from 'class-validator';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
const normalizeEmail = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value;

@ValidatorConstraint({ name: 'unicodeCodePointLength', async: false })
class UnicodeCodePointLength implements ValidatorConstraintInterface {
  validate(value: unknown): boolean { return typeof value === 'string' && Array.from(value).length <= 100; }
  defaultMessage(_arguments?: ValidationArguments): string { return 'Order ID must contain no more than 100 characters.'; }
}

export class TrackOrderDto {
  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Enter the order number shown on your confirmation.' })
  @MaxLength(200)
  @Validate(UnicodeCodePointLength)
  readonly orderNumber!: string;

  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Enter a valid billing email address.' })
  @MaxLength(254)
  readonly billingEmail!: string;
}
