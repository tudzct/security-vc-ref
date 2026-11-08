import { HttpException } from '@nestjs/common';

export interface AuthErrorBody {
  code: string;
  message: string;
  errors?: Record<string, string[]>;
  retryAfterSeconds?: number;
}

export class AuthError extends HttpException {
  constructor(status: number, body: AuthErrorBody) {
    super(body, status);
  }
}
