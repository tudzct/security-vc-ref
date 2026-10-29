import { HttpException } from '@nestjs/common';

export class OrderDetailHttpException extends HttpException {}

const make = (status: number, code: string, message: string, errors?: Record<string, string[]>) =>
  new OrderDetailHttpException({ code, message, ...(errors ? { errors } : {}) }, status);

export const orderDetailError = {
  validation: (errors: Record<string, string[]>) => make(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unauthenticated: () => make(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  notFound: () => make(404, 'ORDER_NOT_FOUND', 'This order is not available.'),
  unavailable: () => make(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.'),
  internal: () => make(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
