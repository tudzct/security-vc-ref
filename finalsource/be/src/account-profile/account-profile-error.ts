import { HttpException } from '@nestjs/common';

export class AccountProfileError extends HttpException {
  constructor(status: number, readonly safeMessage: string) {
    super(safeMessage, status);
  }
}

export const profileValidationError = () =>
  new AccountProfileError(400, 'Please correct the highlighted fields.');
