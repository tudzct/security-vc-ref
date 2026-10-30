import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class JoinDto {
  @ApiProperty() @IsString() displayName!: string;
  @ApiProperty() @IsBoolean() microphoneEnabled!: boolean;
  @ApiProperty() @IsBoolean() cameraEnabled!: boolean;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsString() microphoneDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsString() cameraDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsString() speakerDeviceId?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsUUID() virtualBackgroundId?: string | null;
}
export class StateQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() reactionCursor?: string;
}
