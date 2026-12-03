import { Transform } from 'class-transformer';
import { Equals, IsBoolean, IsEmail, IsString, MaxLength, registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

function PasswordPolicy(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'passwordPolicy', target: target.constructor, propertyName: String(propertyKey), options,
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
        },
        defaultMessage(): string { return 'Password must have at least 8 characters and at most 72 UTF-8 bytes.'; },
      },
    });
  };
}

function MatchesPassword(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'matchesPassword', target: target.constructor, propertyName: String(propertyKey), options,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          const object = args.object as RegisterDto;
          return typeof value === 'string' && value === object.password;
        },
        defaultMessage(): string { return 'Passwords do not match.'; },
      },
    });
  };
}

function TrimmedName(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'trimmedName', target: target.constructor, propertyName: String(propertyKey), options,
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && Array.from(value.trim()).length >= 2 && Array.from(value.trim()).length <= 100;
        },
        defaultMessage(): string { return 'Name must contain 2 to 100 characters.'; },
      },
    });
  };
}

export class RegisterDto {
  @IsString() @TrimmedName() readonly fullName!: string;
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString() @MaxLength(254) @IsEmail() readonly email!: string;
  @IsString() @PasswordPolicy() readonly password!: string;
  @IsString() @MatchesPassword() readonly confirmPassword!: string;
  @IsBoolean() @Equals(true) readonly acceptTerms!: boolean;
}
