import { HttpException } from '@nestjs/common';

export class CheckoutApiError extends HttpException {
  constructor(status: number, readonly code: string, readonly safeMessage: string, readonly errors?: Record<string, string[]>) {
    super({ code, message: safeMessage, ...(errors ? { errors } : {}) }, status);
  }
}
