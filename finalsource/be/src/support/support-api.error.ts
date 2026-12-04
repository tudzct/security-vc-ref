import { HttpException } from '@nestjs/common';

export class SupportApiError extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    readonly safeMessage: string,
    readonly retryAfterSeconds?: number,
  ) {
    super({ code, message: safeMessage, ...(retryAfterSeconds ? { retryAfterSeconds } : {}) }, status);
  }
}

export const supportValidationError = (): SupportApiError =>
  new SupportApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
