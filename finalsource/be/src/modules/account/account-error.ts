import { HttpException } from '@nestjs/common';

export class AccountProfileHttpException extends HttpException {
  constructor(status: number, public readonly code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const accountProfileError = {
  validation: (errors: Record<string, string[]>) => new AccountProfileHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unauthenticated: () => new AccountProfileHttpException(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  changed: () => new AccountProfileHttpException(409, 'PROFILE_CHANGED', 'Your profile changed elsewhere. Reload it before saving again.'),
  unavailable: () => new AccountProfileHttpException(503, 'PROFILE_UNAVAILABLE', 'Your profile is temporarily unavailable. Please try again later.'),
};
