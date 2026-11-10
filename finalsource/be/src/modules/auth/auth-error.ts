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
  loginRateLimited: (seconds: number) => new AuthHttpException(429, 'RATE_LIMIT_EXCEEDED', 'Too many sign-in attempts. Please try again later.', { retryAfterSeconds: seconds }),
  recoveryRateLimited: (seconds: number) => new AuthHttpException(429, 'RATE_LIMIT_EXCEEDED', 'Too many recovery attempts. Please try again later.', { retryAfterSeconds: seconds }),
  invalidRecoveryLink: () => new AuthHttpException(400, 'INVALID_RECOVERY_LINK', 'This recovery link is invalid or no longer available. Please request a new link.'),
  recoveryLinkExpired: () => new AuthHttpException(410, 'RECOVERY_LINK_EXPIRED', 'This recovery link has expired. Please request a new link.'),
  recoveryServiceUnavailable: () => new AuthHttpException(503, 'RECOVERY_SERVICE_UNAVAILABLE', 'Password recovery is temporarily unavailable. Please try again later.'),
  currentPasswordIncorrect: () => new AuthHttpException(400, 'CURRENT_PASSWORD_INCORRECT', 'Current password is incorrect.'),
  passwordChangeUnauthenticated: () => new AuthHttpException(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  passwordChangeRateLimited: (seconds: number) => new AuthHttpException(429, 'PASSWORD_CHANGE_RATE_LIMITED', 'Too many password-change attempts. Please try again later.', { retryAfterSeconds: seconds }),
  passwordChangeUnavailable: () => new AuthHttpException(503, 'PASSWORD_CHANGE_UNAVAILABLE', 'Password change is temporarily unavailable. Please try again later.'),
  invalidCredentials: () => new AuthHttpException(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.'),
  unauthenticated: () => new AuthHttpException(401, 'UNAUTHENTICATED', 'Please sign in to continue.'),
  unsupportedMediaType: () => new AuthHttpException(415, 'UNSUPPORTED_MEDIA_TYPE', 'Use application/json for this request.'),
  authServiceUnavailable: () => new AuthHttpException(503, 'AUTH_SERVICE_UNAVAILABLE', 'Sign-in is temporarily unavailable. Please try again later.'),
  deliveryFailed: () => new AuthHttpException(503, 'VERIFICATION_DELIVERY_FAILED', 'Unable to send the verification email. Please try again.'),
  internal: () => new AuthHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
