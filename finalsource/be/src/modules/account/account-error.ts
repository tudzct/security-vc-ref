import { HttpException } from '@nestjs/common';

export class AccountError extends HttpException {
  constructor(status: number, public readonly code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}
