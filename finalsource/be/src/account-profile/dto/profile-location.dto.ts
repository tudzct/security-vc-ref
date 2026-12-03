import { IsIn, IsString, Matches } from 'class-validator';

export class ProfileLocationDto {
  @IsString()
  @IsIn(['US'])
  countryCode!: 'US';

  @IsString()
  @IsIn(['CA'])
  regionCode!: 'CA';

  @IsString()
  @Matches(/^[0-9]{5}$/)
  postalCode!: string;
}
