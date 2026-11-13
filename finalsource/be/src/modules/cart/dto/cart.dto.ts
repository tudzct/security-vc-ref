import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsInt, IsUUID, Max, Min, ValidateNested } from 'class-validator';

const maximumRevision = 4_294_967_295;

export class EmptyCartQueryDto {}

export class AddCartItemDto {
  @IsUUID()
  readonly variantId!: string;

  @IsInt()
  @Min(1)
  @Max(99)
  readonly quantity!: number;

  @IsInt()
  @Min(0)
  @Max(maximumRevision)
  readonly expectedRevision!: number;
}

export class ReplaceCartItemDto {
  @IsUUID()
  readonly variantId!: string;

  @IsInt()
  @Min(1)
  @Max(99)
  readonly quantity!: number;
}

export class ReplaceCartDto {
  @IsInt()
  @Min(0)
  @Max(maximumRevision)
  readonly expectedRevision!: number;

  @IsArray()
  @ArrayMaxSize(50)
  @ArrayUnique((item: ReplaceCartItemDto) => item.variantId)
  @ValidateNested({ each: true })
  @Type(() => ReplaceCartItemDto)
  readonly items!: ReplaceCartItemDto[];
}
