import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDefined, IsEmail, IsIn, IsInt, IsString, Matches, Max, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

export class CheckoutContactDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsDefined() @IsEmail() @MaxLength(254)
  email!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsDefined() @Matches(/^\+[1-9]\d{7,14}$/)
  phone!: string;
}

export class CheckoutAddressDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsDefined() @IsString() @MaxLength(100)
  firstName!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsDefined() @IsString() @MaxLength(100)
  lastName!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @ValidateIf((_object, value: unknown) => value !== null) @IsDefined() @IsString() @MaxLength(100)
  company!: string | null;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsDefined() @IsString() @MaxLength(200)
  addressLine!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  countryCode!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  regionCode!: string;

  @IsDefined() @Matches(/^[A-Z_]{1,40}$/)
  cityCode!: string;

  @IsDefined() @Matches(/^[0-9]{5}$/)
  postalCode!: string;
}

export class CreateQuoteDto {
  @IsDefined() @IsInt() @Min(0) @Max(2147483647)
  expectedCartRevision!: number;

  @IsDefined() @ValidateNested() @Type(() => CheckoutContactDto)
  contact!: CheckoutContactDto;

  @IsDefined() @ValidateNested() @Type(() => CheckoutAddressDto)
  billingAddress!: CheckoutAddressDto;

  @IsDefined() @IsBoolean()
  shipToDifferentAddress!: boolean;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @ValidateNested()
  @Type(() => CheckoutAddressDto)
  shippingAddress!: CheckoutAddressDto | null;

  @IsDefined() @IsIn(['CASH_ON_DELIVERY', 'VENMO', 'PAYPAL', 'AMAZON_PAY', 'CARD'])
  paymentMethod!: 'CASH_ON_DELIVERY' | 'VENMO' | 'PAYPAL' | 'AMAZON_PAY' | 'CARD';

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsString()
  orderNotes!: string | null;
}

export class PlaceOrderDto {
  @IsDefined() @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  quoteId!: string;
}
