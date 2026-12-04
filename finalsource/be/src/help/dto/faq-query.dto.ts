import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const HELP_TOPIC_IDS = ['orders', 'account', 'shopping', 'delivery', 'payments'] as const;

export class FaqQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  readonly q?: string;

  @IsOptional()
  @IsString()
  @IsIn(HELP_TOPIC_IDS)
  readonly topic?: string;
}

export class HelpTopicsQueryDto {}
