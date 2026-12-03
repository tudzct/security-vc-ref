import { IsUUID } from 'class-validator';

export class ComparisonVariantParamDto {
  @IsUUID()
  variantId!: string;
}
