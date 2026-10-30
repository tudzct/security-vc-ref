import { IsIn, IsInt, IsOptional, Matches } from 'class-validator';
import { uuidPattern } from './session-data';

export class StageCommandDto {
  @IsIn(['CREATE', 'ACCEPT', 'REJECT', 'CANCEL'])
  readonly action!: 'CREATE' | 'ACCEPT' | 'REJECT' | 'CANCEL';

  @IsOptional() @Matches(uuidPattern)
  readonly requestId?: string | null;

  @IsOptional() @IsInt()
  readonly expectedVersion?: number | null;
}
