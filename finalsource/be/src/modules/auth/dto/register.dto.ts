import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Matches(/\S/, { message: 'fullName cannot be blank.' })
  @MaxLength(255)
  readonly fullName!: string;

  @ApiProperty({ format: 'email', maxLength: 254 })
  @IsEmail()
  @MaxLength(254)
  readonly email!: string;

  @ApiProperty({ format: 'password' })
  @IsString()
  @Matches(/\S/, { message: 'password cannot be blank.' })
  readonly password!: string;

  @ApiProperty({ format: 'password' })
  @IsString()
  @Matches(/\S/, { message: 'confirm Password cannot be blank.' })
  readonly 'confirm Password'!: string;
}
