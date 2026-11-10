import { Transform, type TransformFnParams } from 'class-transformer';
import { IsEmail, IsString, MaxLength, registerDecorator, type ValidationOptions } from 'class-validator';

function IsLoginPasswordLength(validationOptions?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isLoginPasswordLength',
      target: target.constructor,
      propertyName: propertyKey.toString(),
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && Array.from(value).length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
        },
        defaultMessage(): string {
          return 'Password must be at least 8 characters and at most 72 UTF-8 bytes.';
        },
      },
    });
  };
}

export class LoginDto {
  @Transform(({ value }: TransformFnParams): unknown => (typeof value === 'string' ? value.trim().toLowerCase() : value as unknown))
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254, { message: 'Email address must be at most 254 characters.' })
  readonly email!: string;

  @IsString()
  @IsLoginPasswordLength()
  readonly password!: string;
}
