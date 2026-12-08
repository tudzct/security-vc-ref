import { IsOptional, Matches } from 'class-validator';

export class OrderHistoryQueryDto {
  @IsOptional()
  @Matches(/^[1-9][0-9]{0,5}$/u, { message: 'Page must be an integer from 1 to 1000000.' })
  readonly page?: string;
}
