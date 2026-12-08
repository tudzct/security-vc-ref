import { IsBoolean } from 'class-validator';

export class SetBrowsingHistoryPreferenceDto {
  @IsBoolean()
  enabled!: boolean;
}
