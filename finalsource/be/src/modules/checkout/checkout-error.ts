import { HttpException } from '@nestjs/common';

export class CheckoutHttpException extends HttpException {}
const make = (status: number, code: string, message: string, errors?: Record<string, string[]>) => new CheckoutHttpException({ code, message, ...(errors ? { errors } : {}) }, status);
export const checkoutError = {
  validation: (errors: Record<string, string[]>) => make(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  notFound: () => make(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.'),
  cartEmpty: () => make(409, 'CART_EMPTY', 'Your cart is empty.'),
  cartChanged: () => make(409, 'CART_CHANGED', 'Your cart changed. Review it before trying again.'),
  quantity: () => make(409, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.'),
  expired: () => make(409, 'QUOTE_EXPIRED', 'Your checkout quote has expired. Review a new quote before placing your order.'),
  changed: () => make(409, 'QUOTE_CHANGED', 'Checkout prices have changed. Review a new quote before placing your order.'),
  accountChanged: () => make(409, 'CHECKOUT_ACCOUNT_CHANGED', 'Your checkout account changed. Review a new quote before placing your order.'),
  delivery: () => make(422, 'DELIVERY_UNAVAILABLE', 'This address is outside the supported delivery area.'),
  payment: () => make(422, 'PAYMENT_METHOD_UNAVAILABLE', 'This payment method is not available.'),
  unavailable: () => make(503, 'CHECKOUT_UNAVAILABLE', 'Checkout is temporarily unavailable. Please try again later.'),
};
