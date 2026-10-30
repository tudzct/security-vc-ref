import { ApiProperty } from '@nestjs/swagger';
import { IsDefined, IsInt, IsString, ValidateIf } from 'class-validator';

export class SpotlightCommandDto {
  @ApiProperty({ nullable: true })
  @ValidateIf((_object: unknown, value: unknown) => value !== null)
  @IsDefined() @IsString()
  readonly targetParticipantId!: string | null;

  @ApiProperty({ type: 'integer' }) @IsDefined() @IsInt()
  readonly expectedVersion!: number;
}
