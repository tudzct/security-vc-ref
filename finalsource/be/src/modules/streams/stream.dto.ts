import { IsIn, IsInt, IsString, IsOptional, MaxLength } from 'class-validator';
export class StreamCommandDto {
  @IsIn(['START', 'STOP']) action!: 'START' | 'STOP';
  @IsInt() expectedVersion!: number;
}
export class MediaAuthDto {
  @IsOptional() @IsString() @MaxLength(1024) userAgent?: string;
  @IsString() @MaxLength(256) action!: string;
  @IsString() @MaxLength(256) path!: string;
  @IsOptional() @IsString() @MaxLength(16384) token?: string;
  @IsOptional() @IsString() @MaxLength(512) user?: string;
  @IsOptional() @IsString() @MaxLength(16384) password?: string;
  @IsOptional() @IsString() @MaxLength(128) ip?: string;
  @IsOptional() @IsString() @MaxLength(64) protocol?: string;
  @IsOptional() @IsString() @MaxLength(128) id?: string;
  @IsOptional() @IsString() @MaxLength(1024) query?: string;
}
