import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, Validate, ValidatorConstraint, type ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'validOrderNumber', async: false })
class ValidOrderNumber implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    const points = Array.from(value);
    return points.length >= 1 && points.length <= 100 && !/[\u0000-\u001f\u007f-\u009f]/u.test(value);
  }

  defaultMessage(): string {
    return 'Enter a valid order number.';
  }
}

export class TrackOrderDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Validate(ValidOrderNumber)
  orderNumber!: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString()
  @IsEmail()
  @MaxLength(254)
  billingEmail!: string;
}
