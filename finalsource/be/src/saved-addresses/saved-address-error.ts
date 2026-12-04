import { HttpException } from '@nestjs/common';

export class SavedAddressError extends HttpException {
  constructor(status: number, readonly safeMessage: string) {
    super(safeMessage, status);
  }
}

export const savedAddressValidationError = () =>
  new SavedAddressError(400, 'Please correct the highlighted fields.');
