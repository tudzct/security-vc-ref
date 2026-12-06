import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsInt, IsUUID, Max, Min, ValidateNested } from 'class-validator';

export class UpdateCartItemDto {
  @IsUUID('4')
  readonly variantId!: string;

  @IsInt()
  @Min(1)
  @Max(99)
  readonly quantity!: number;
}

export class UpdateCartDto {
  @IsInt()
  @Min(0)
  @Max(4_294_967_295)
  readonly expectedRevision!: number;

  @IsArray()
  @ArrayMaxSize(50)
  @ArrayUnique((item: UpdateCartItemDto) => item.variantId)
  @ValidateNested({ each: true })
  @Type(() => UpdateCartItemDto)
  readonly items!: UpdateCartItemDto[];
}
