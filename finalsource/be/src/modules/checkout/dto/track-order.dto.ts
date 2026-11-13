import { Transform } from 'class-transformer';
import { IsDefined, IsEmail, IsString, MaxLength, Matches, registerDecorator, type ValidationArguments, type ValidationOptions } from 'class-validator';

function trim(lowercase = false) {
  return Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const normalized = value.trim();
    return lowercase ? normalized.toLowerCase() : normalized;
  });
}

function CodePointLength(minimum: number, maximum: number, options?: ValidationOptions) {
  return (target: object, propertyName: string): void => {
    registerDecorator({
      name: 'codePointLength',
      target: target.constructor,
      propertyName,
      constraints: [minimum, maximum],
      options,
      validator: {
        validate(value: unknown, arguments_: ValidationArguments): boolean {
          if (typeof value !== 'string') return false;
          const [min, max] = arguments_.constraints as [number, number];
          return [...value].length >= min && [...value].length <= max;
        },
      },
    });
  };
}

export class TrackOrderDto {
  @IsDefined()
  @IsString()
  @trim()
  @CodePointLength(1, 100, { message: 'Enter an order number between 1 and 100 characters.' })
  @Matches(/^[^\u0000-\u001F\u007F-\u009F]+$/u, { message: 'Order number cannot contain control characters.' })
  readonly orderNumber!: string;

  @IsDefined()
  @IsString()
  @trim(true)
  @IsEmail({}, { message: 'Enter a valid billing email address.' })
  @MaxLength(254, { message: 'Billing email must be at most 254 characters.' })
  readonly billingEmail!: string;
}
