import { IsOptional, IsUUID, Matches, MaxLength } from 'class-validator';

export class ProductSlugDto {
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  readonly slug!: string;
}

export class ProductDetailQueryDto {
  @IsOptional()
  @IsUUID()
  readonly variant?: string;
}
