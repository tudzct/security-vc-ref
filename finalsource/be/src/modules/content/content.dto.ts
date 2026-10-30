import { IsIn, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
export class ContentCommandDto {
  @IsIn(['START', 'STOP']) action!: 'START' | 'STOP';
  @IsOptional() @IsIn(['SCREEN', 'PDF']) kind?: 'SCREEN' | 'PDF' | null;
  @IsOptional() @IsString() @MaxLength(2048) sourceReference?: string | null;
  @IsOptional() @IsInt() expectedVersion?: number | null;
}
export class ScreenSourceDto { @IsIn(['SCREEN']) kind!: 'SCREEN'; }
