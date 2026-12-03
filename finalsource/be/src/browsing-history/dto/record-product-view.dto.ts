import { IsUUID } from 'class-validator';

export class RecordProductViewDto {
  @IsUUID()
  productId!: string;
}
