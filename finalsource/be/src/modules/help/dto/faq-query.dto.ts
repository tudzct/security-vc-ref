import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

const trimBlankToUndefined = ({ value }: { value: unknown }): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

export const helpTopicIds = ['orders', 'account', 'shopping', 'delivery', 'payments'] as const;
export type HelpTopicId = (typeof helpTopicIds)[number];

export class FaqQueryDto {
  @IsOptional()
  @Transform(trimBlankToUndefined)
  @IsString()
  @MaxLength(100)
  readonly q?: string;

  @IsOptional()
  @Transform(trimBlankToUndefined)
  @IsString()
  @IsIn(helpTopicIds)
  readonly topic?: HelpTopicId;
}
