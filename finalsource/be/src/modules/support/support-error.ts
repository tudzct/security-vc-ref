import { HttpException } from '@nestjs/common';

export class SupportHttpException extends HttpException {
  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super({ code, message, ...details }, status);
  }
}

export const supportError = {
  validation: (errors: Record<string, string[]>) => new SupportHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', { errors }),
  conflict: () => new SupportHttpException(409, 'SUBMISSION_CONFLICT', 'This submission identifier was already used for different content.'),
  rateLimited: (retryAfterSeconds: number) => new SupportHttpException(429, 'SUPPORT_RATE_LIMITED', 'Too many support requests. Please try again later.', { retryAfterSeconds }),
  unavailable: () => new SupportHttpException(503, 'SUPPORT_UNAVAILABLE', 'Support requests are temporarily unavailable. Please try again later.'),
};
