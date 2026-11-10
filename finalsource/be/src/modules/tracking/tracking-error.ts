import { HttpException } from '@nestjs/common';

export class TrackingHttpException extends HttpException {}

const make = (status: number, code: string, message: string, errors?: Record<string, string[]>) =>
  new TrackingHttpException({ code, message, ...(errors ? { errors } : {}) }, status);

export const trackingError = {
  validation: (errors: Record<string, string[]>) => make(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  notFound: () => make(404, 'ORDER_NOT_FOUND', 'No matching order is available. Check your order number and billing email in the browser used at checkout.'),
  unavailable: () => make(503, 'TRACKING_UNAVAILABLE', 'Order tracking is temporarily unavailable. Please try again later.'),
};
