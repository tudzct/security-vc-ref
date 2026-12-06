import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class AddCartItemDto {
  @IsUUID('4')
  readonly variantId!: string;

  @IsInt()
  @Min(1)
  @Max(99)
  readonly quantity!: number;

  @IsInt()
  @Min(0)
  @Max(4_294_967_295)
  readonly expectedRevision!: number;
}
