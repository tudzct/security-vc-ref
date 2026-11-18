import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { helpTopicIds, HelpTopicId } from '../help.types';

function trimOptional({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}

export class FaqQueryDto {
  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  @IsIn(helpTopicIds)
  topic?: HelpTopicId;
}
