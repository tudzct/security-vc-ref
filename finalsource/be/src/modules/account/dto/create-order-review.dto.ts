import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, Min, Validate } from 'class-validator';
import { ValidatorConstraint, type ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'feedbackCodePointLength', async: false })
class FeedbackCodePointLengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && Array.from(value).length >= 1 && Array.from(value).length <= 2000;
  }

  defaultMessage(): string {
    return 'Feedback must contain between 1 and 2000 characters.';
  }
}

export class CreateOrderReviewDto {
  @IsInt({ message: 'Rating must be an integer.' })
  @Min(1, { message: 'Rating must be between 1 and 5.' })
  @Max(5, { message: 'Rating must be between 1 and 5.' })
  readonly rating!: number;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Feedback must be text.' })
  @Validate(FeedbackCodePointLengthConstraint)
  readonly feedback!: string;
}
