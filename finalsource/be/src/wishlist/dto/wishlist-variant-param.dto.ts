import { IsUUID } from 'class-validator';

export class WishlistVariantParamDto {
  @IsUUID()
  variantId!: string;
}
