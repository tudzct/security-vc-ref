import { ValidationError } from 'class-validator';
import { AuthError } from '../modules/auth/auth-error';

export function createValidationException(validationErrors: ValidationError[]): AuthError {
  const errors: Record<string, string[]> = {};
  collectErrors(validationErrors, '', errors);
  return new AuthError(400, {
    code: 'VALIDATION_ERROR',
    message: 'Please correct the highlighted fields.',
    errors,
  });
}

function collectErrors(items: ValidationError[], parent: string, output: Record<string, string[]>): void {
  for (const item of items) {
    const path = parent ? `${parent}.${item.property}` : item.property;
    const messages = item.constraints ? Object.values(item.constraints) : [];
    if (messages.length > 0) output[path] = messages;
    if (item.children && item.children.length > 0) collectErrors(item.children, path, output);
  }
}
