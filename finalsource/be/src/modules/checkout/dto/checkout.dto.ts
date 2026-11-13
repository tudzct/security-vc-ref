import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator';

const maximumRevision = 4_294_967_295;
export const paymentMethods = ['CASH_ON_DELIVERY', 'VENMO', 'PAYPAL', 'AMAZON_PAY', 'CARD'] as const;
export type CheckoutPaymentMethod = typeof paymentMethods[number];

function trimmed(options?: { nullableBlank?: boolean; lowercase?: boolean }) {
  return Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const normalized = value.trim();
    if (options?.nullableBlank && normalized.length === 0) return null;
    return options?.lowercase ? normalized.toLowerCase() : normalized;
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
          const length = [...value].length;
          return length >= min && length <= max;
        },
      },
    });
  };
}

export class EmptyCheckoutQueryDto {}

export class CheckoutContactDto {
  @IsDefined()
  @IsString()
  @trimmed({ lowercase: true })
  @IsEmail({}, { message: 'Email must be valid.' })
  @MaxLength(254, { message: 'Email must be at most 254 characters.' })
  readonly email!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @Matches(/^\+[1-9][0-9]{7,14}$/, { message: 'Phone number must include a country code and 8 to 15 digits.' })
  readonly phone!: string;
}

export class CheckoutAddressDto {
  @IsDefined()
  @IsString()
  @trimmed()
  @CodePointLength(1, 100, { message: 'First name must be between 1 and 100 characters.' })
  readonly firstName!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @CodePointLength(1, 100, { message: 'Last name must be between 1 and 100 characters.' })
  readonly lastName!: string;

  @IsDefined()
  @trimmed({ nullableBlank: true })
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  @CodePointLength(1, 100, { message: 'Company must be between 1 and 100 characters.' })
  readonly company!: string | null;

  @IsDefined()
  @IsString()
  @trimmed()
  @CodePointLength(1, 200, { message: 'Address must be between 1 and 200 characters.' })
  readonly addressLine!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @Matches(/^[A-Z_]{1,40}$/, { message: 'Country must be a supported uppercase code.' })
  readonly countryCode!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @Matches(/^[A-Z_]{1,40}$/, { message: 'Region must be a supported uppercase code.' })
  readonly regionCode!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @Matches(/^[A-Z_]{1,40}$/, { message: 'City must be a supported uppercase code.' })
  readonly cityCode!: string;

  @IsDefined()
  @IsString()
  @trimmed()
  @Matches(/^[0-9]{5}$/, { message: 'Postal code must contain exactly five digits.' })
  readonly postalCode!: string;
}

export class CreateCheckoutQuoteDto {
  @IsDefined()
  @IsInt()
  @Min(0)
  @Max(maximumRevision)
  readonly expectedCartRevision!: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => CheckoutContactDto)
  readonly contact!: CheckoutContactDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => CheckoutAddressDto)
  readonly billingAddress!: CheckoutAddressDto;

  @IsDefined()
  @IsBoolean()
  readonly shipToDifferentAddress!: boolean;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @ValidateNested()
  @Type(() => CheckoutAddressDto)
  readonly shippingAddress!: CheckoutAddressDto | null;

  @IsDefined()
  @IsString()
  @IsIn(paymentMethods, { message: 'Payment method is not recognized.' })
  readonly paymentMethod!: CheckoutPaymentMethod;

  @IsDefined()
  @trimmed({ nullableBlank: true })
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  @CodePointLength(1, 500, { message: 'Order notes must be between 1 and 500 characters.' })
  readonly orderNotes!: string | null;
}

export class CheckoutQuoteIdDto {
  @IsUUID()
  readonly quoteId!: string;
}

export class PlaceOrderDto {
  @IsDefined()
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  readonly quoteId!: string;
}
