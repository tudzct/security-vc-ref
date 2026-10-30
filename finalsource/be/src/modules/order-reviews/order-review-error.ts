import { HttpException } from '@nestjs/common';

export class OrderReviewHttpException extends HttpException {}

const make = (status: number, code: string, message: string, errors?: Record<string, string[]>) =>
  new OrderReviewHttpException({ code, message, ...(errors ? { errors } : {}) }, status);

export const orderReviewError = {
  validation: (errors: Record<string, string[]>) => make(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unauthenticated: () => make(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  notFound: () => make(404, 'ORDER_NOT_FOUND', 'This order is not available.'),
  notDelivered: () => make(409, 'ORDER_NOT_DELIVERED', 'You can review this order after delivery.'),
  alreadyExists: () => make(409, 'REVIEW_ALREADY_EXISTS', 'This order already has a review.'),
  unavailable: () => make(503, 'REVIEW_UNAVAILABLE', 'Order reviews are temporarily unavailable. Please try again later.'),
  internal: () => make(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
