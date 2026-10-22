import { HttpException } from '@nestjs/common';

export interface AuthErrorBody {
  code: string;
  message: string;
  errors?: Record<string, string[]>;
  retryAfterSeconds?: number;
}

export class AuthHttpException extends HttpException {
  constructor(status: number, public readonly code: string, message: string, extra?: Pick<AuthErrorBody, 'errors' | 'retryAfterSeconds'>) {
    super({ code, message, ...extra }, status);
  }
}

export const authError = {
  validation: (errors: Record<string, string[]>) => new AuthHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', { errors }),
  emailExists: () => new AuthHttpException(409, 'EMAIL_ALREADY_REGISTERED', 'This email is already registered. Please sign in.'),
  invalidCode: () => new AuthHttpException(400, 'INVALID_VERIFICATION_CODE', 'The verification code is incorrect.'),
  expired: () => new AuthHttpException(410, 'VERIFICATION_EXPIRED', 'Your verification code has expired. Please register again.'),
  notFound: () => new AuthHttpException(404, 'REGISTRATION_NOT_FOUND', 'Registration not found. Please register again.'),
  alreadyVerified: () => new AuthHttpException(409, 'ALREADY_VERIFIED', 'This email has already been verified. Please sign in.'),
  exhausted: () => new AuthHttpException(409, 'VERIFICATION_ATTEMPTS_EXHAUSTED', 'Too many incorrect verification attempts. Please register again.'),
  notReady: () => new AuthHttpException(409, 'VERIFICATION_NOT_READY', 'Verification email is not ready. Please try again shortly.'),
  rateLimited: (seconds: number) => new AuthHttpException(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests. Please try again later.', { retryAfterSeconds: seconds }),
  deliveryFailed: () => new AuthHttpException(503, 'VERIFICATION_DELIVERY_FAILED', 'Unable to send the verification email. Please try again.'),
  internal: () => new AuthHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
