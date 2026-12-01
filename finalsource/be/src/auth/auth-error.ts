import { HttpException, HttpStatus } from '@nestjs/common';
export interface SafeErrorBody { code: string; message: string; errors?: Record<string, string[]>; retryAfterSeconds?: number }
export class AuthError extends HttpException {
  constructor(status: number, readonly safe: SafeErrorBody) { super(safe, status); }
}
export const authError = (status: number, code: string, message: string, extra?: Partial<SafeErrorBody>) => new AuthError(status, { code, message, ...extra });
export const internalError = () => authError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
