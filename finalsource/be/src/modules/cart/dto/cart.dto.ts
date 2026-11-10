import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, IsUUID, Max, Min, ValidateNested } from 'class-validator';

export class AddCartItemDto {
  @IsUUID('4') readonly variantId!: string;
  @IsInt() @Min(1) @Max(99) readonly quantity!: number;
  @IsInt() @Min(0) @Max(Number.MAX_SAFE_INTEGER) readonly expectedRevision!: number;
}

export class ReplaceCartItemDto {
  @IsUUID('4') readonly variantId!: string;
  @IsInt() @Min(1) @Max(99) readonly quantity!: number;
}

export class ReplaceCartDto {
  @IsInt() @Min(0) @Max(Number.MAX_SAFE_INTEGER) readonly expectedRevision!: number;
  @IsArray() @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => ReplaceCartItemDto)
  readonly items!: ReplaceCartItemDto[];
}
