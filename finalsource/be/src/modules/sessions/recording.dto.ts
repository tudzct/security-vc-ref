import { IsIn, IsInt, ValidateIf } from 'class-validator';
export class RecordingCommandDto {
  @IsIn(['START','STOP']) readonly action!: 'START' | 'STOP';
  @ValidateIf((_object: unknown,value:unknown)=>value!==undefined&&value!==null) @IsInt() readonly expectedVersion?: number | null;
}
