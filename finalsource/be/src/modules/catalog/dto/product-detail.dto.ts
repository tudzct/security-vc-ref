import { IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

const productSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class ProductSlugParamDto {
  @IsString()
  @MaxLength(160)
  @Matches(productSlugPattern)
  slug!: string;
}

export class ProductDetailQueryDto {
  @IsOptional()
  @IsString()
  @IsUUID()
  variant?: string;
}
