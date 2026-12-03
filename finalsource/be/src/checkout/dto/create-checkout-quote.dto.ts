import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDefined, IsEmail, IsIn, IsInt, IsString, Length, Matches, Min, ValidateIf, ValidateNested } from 'class-validator';
import { AddressDto } from './address.dto';

export class CheckoutContactDto {
  @IsDefined()
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail()
  @Length(1, 254)
  email!: string;

  @IsDefined()
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Matches(/^\+[1-9][0-9]{7,14}$/)
  phone!: string;
}

export class CreateCheckoutQuoteDto {
  @IsDefined()
  @IsInt()
  @Min(0)
  expectedCartRevision!: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => CheckoutContactDto)
  contact!: CheckoutContactDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => AddressDto)
  billingAddress!: AddressDto;

  @IsDefined()
  @IsBoolean()
  shipToDifferentAddress!: boolean;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @ValidateNested()
  @Type(() => AddressDto)
  shippingAddress!: AddressDto | null;

  @IsDefined()
  @IsString()
  @IsIn(['CASH_ON_DELIVERY', 'VENMO', 'PAYPAL', 'AMAZON_PAY', 'CARD'])
  paymentMethod!: string;

  @IsDefined()
  @ValidateIf((_object, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? (value.trim() || null) : value)
  @IsString()
  @Length(1, 500)
  orderNotes!: string | null;
}
