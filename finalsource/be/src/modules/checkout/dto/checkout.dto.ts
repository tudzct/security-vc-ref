import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
const nullableTrim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() || null : value;

export class AddressDto {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(100) readonly firstName!: string;
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(100) readonly lastName!: string;
  @Transform(nullableTrim) @IsOptional() @IsString() @MaxLength(100) readonly company!: string | null;
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(200) readonly addressLine!: string;
  @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly countryCode!: string;
  @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly regionCode!: string;
  @IsString() @Matches(/^[A-Z_]{1,40}$/) readonly cityCode!: string;
  @IsString() @Matches(/^\d{5}$/) readonly postalCode!: string;
}
export class ContactDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) readonly email!: string;
  @IsString() @Matches(/^\+[1-9]\d{7,14}$/) readonly phone!: string;
}
export class CreateQuoteDto {
  @IsInt() @Min(0) @Max(Number.MAX_SAFE_INTEGER) readonly expectedCartRevision!: number;
  @ValidateNested() @Type(() => ContactDto) readonly contact!: ContactDto;
  @ValidateNested() @Type(() => AddressDto) readonly billingAddress!: AddressDto;
  @IsBoolean() readonly shipToDifferentAddress!: boolean;
  @ValidateIf((o: CreateQuoteDto) => o.shipToDifferentAddress) @ValidateNested() @Type(() => AddressDto) readonly shippingAddress!: AddressDto | null;
  @IsIn(['CASH_ON_DELIVERY', 'VENMO', 'PAYPAL', 'AMAZON_PAY', 'CARD']) readonly paymentMethod!: string;
  @Transform(nullableTrim) @IsOptional() @IsString() @MaxLength(500) readonly orderNotes!: string | null;
}
export class PlaceOrderDto { @IsUUID('4') readonly quoteId!: string; }
