import { IsUUID } from 'class-validator';

export class RecordBrowsingHistoryViewDto {
  @IsUUID()
  productId!: string;
}
