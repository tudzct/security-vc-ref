import { IsIn, IsInt } from 'class-validator';
export class DepartureCommandDto {
  @IsIn(['LEAVE','END']) readonly kind!: 'LEAVE' | 'END';
  @IsInt() readonly expectedVersion!: number;
}
