import { HttpException } from '@nestjs/common';

export interface HelpErrorDetails {
  readonly errors?: Record<string, string[]>;
  readonly retryAfterSeconds?: number;
}

export class HelpError extends HttpException {
  constructor(status: number, code: string, message: string, details: HelpErrorDetails = {}) {
    super({ code, message, ...details }, status);
  }
}
