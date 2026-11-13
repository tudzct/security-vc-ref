import { HttpException } from '@nestjs/common';

export class TrackingError extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}
