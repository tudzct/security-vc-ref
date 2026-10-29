import { HttpException } from '@nestjs/common';

export class AccountOrderHttpException extends HttpException {}

const make = (status: number, code: string, message: string, errors?: Record<string, string[]>) =>
  new AccountOrderHttpException({ code, message, ...(errors ? { errors } : {}) }, status);

export const accountOrderError = {
  validation: (errors: Record<string, string[]>) => make(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unavailable: () => make(503, 'ORDER_HISTORY_UNAVAILABLE', 'Order history is temporarily unavailable. Please try again later.'),
  internal: () => make(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
