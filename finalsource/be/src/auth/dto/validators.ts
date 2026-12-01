import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
@ValidatorConstraint({ name: 'PasswordBytes', async: false })
export class PasswordBytes implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    const codePoints = Array.from(value).length;
    const bytes = new TextEncoder().encode(value).length;
    return codePoints >= 8 && bytes <= 72;
  }
  defaultMessage(): string { return 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.'; }
}
