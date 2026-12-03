import { IsDefined, IsUUID } from 'class-validator';

export class PlaceOrderDto {
  @IsDefined()
  @IsUUID('4')
  quoteId!: string;
}
