import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, Min, registerDecorator } from 'class-validator';
import type { ValidationArguments, ValidationOptions } from 'class-validator';

function IsCodePointLength(minimum: number, maximum: number, options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isCodePointLength',
      target: target.constructor,
      propertyName: propertyKey.toString(),
      constraints: [minimum, maximum],
      options,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          if (typeof value !== 'string') return false;
          const [min, max] = args.constraints as [number, number];
          const length = Array.from(value).length;
          return length >= min && length <= max;
        },
      },
    });
  };
}

export class CreateOrderReviewDto {
  @IsInt({ message: 'rating must be a JSON integer.' })
  @Min(1, { message: 'rating must be at least 1.' })
  @Max(5, { message: 'rating must be at most 5.' })
  rating!: number;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'feedback must be a string.' })
  @IsCodePointLength(1, 2000, { message: 'feedback must contain 1–2000 characters.' })
  feedback!: string;
}
