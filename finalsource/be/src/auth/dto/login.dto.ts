import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, Validate, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({name:'LoginPassword',async:false})
class LoginPassword implements ValidatorConstraintInterface {
  validate(value:unknown):boolean {
    return typeof value==='string'&&Array.from(value).length>=8&&Buffer.byteLength(value,'utf8')<=72;
  }
  defaultMessage():string{return 'Enter a valid password.';}
}

export class LoginDto {
  @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value)
  @IsEmail() @MaxLength(254)
  email!:string;

  @IsString() @Validate(LoginPassword)
  password!:string;
}
