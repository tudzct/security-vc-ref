import { Transform } from 'class-transformer';
import { IsDefined, IsEmail, IsString, MaxLength } from 'class-validator';

export class TrackOrderDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsDefined() @IsString() @MaxLength(200)
  orderNumber!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsDefined() @IsEmail() @MaxLength(254)
  billingEmail!: string;
}
