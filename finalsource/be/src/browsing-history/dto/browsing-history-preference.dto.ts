import { IsBoolean } from 'class-validator';

export class BrowsingHistoryPreferenceDto {
  @IsBoolean()
  enabled!: boolean;
}
