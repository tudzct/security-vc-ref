import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsString, ValidateIf } from 'class-validator';

export class PreferencePatchDto {
  @ApiPropertyOptional({ nullable: true }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsString()
  microphoneDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsString()
  cameraDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsString()
  speakerDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsString()
  virtualBackgroundId?: string | null;
  @ApiPropertyOptional({ enum: ['EQUAL_PROMINENCE', 'SIDEBAR', 'PRESENTER'] }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsIn(['EQUAL_PROMINENCE', 'SIDEBAR', 'PRESENTER'])
  layout?: 'EQUAL_PROMINENCE' | 'SIDEBAR' | 'PRESENTER';
  @ApiPropertyOptional({ nullable: true }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsString()
  focusedParticipantId?: string | null;
  @ApiPropertyOptional({ nullable: true, enum: ['CHAT', 'PARTICIPANTS', 'SETTINGS'] }) @ValidateIf((_object: unknown, value: unknown) => value !== undefined && value !== null) @IsIn(['CHAT', 'PARTICIPANTS', 'SETTINGS'])
  sidePanel?: 'CHAT' | 'PARTICIPANTS' | 'SETTINGS' | null;
  @ApiPropertyOptional() @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsBoolean()
  pictureInPicture?: boolean;
}
