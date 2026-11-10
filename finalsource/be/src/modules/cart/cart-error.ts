import { HttpException } from '@nestjs/common';

export class CartHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const cartError = {
  validation: (errors: Record<string, string[]>) => new CartHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  variantNotFound: () => new CartHttpException(404, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'),
  quantityUnavailable: () => new CartHttpException(409, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.'),
  limitReached: () => new CartHttpException(409, 'CART_LIMIT_REACHED', 'Your cart can contain at most 50 product configurations.'),
  changed: () => new CartHttpException(409, 'CART_CHANGED', 'Your cart changed. Review it before trying again.'),
  catalogUnavailable: () => new CartHttpException(503, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'),
  unavailable: () => new CartHttpException(503, 'CART_UNAVAILABLE', 'Your cart is temporarily unavailable. Please try again later.'),
  internal: () => new CartHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
