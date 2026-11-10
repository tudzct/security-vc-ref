import { HttpException } from '@nestjs/common';

export class WishlistHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const wishlistError = {
  validation: (errors: Record<string, string[]>) => new WishlistHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  variantNotFound: () => new WishlistHttpException(404, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'),
  limitReached: () => new WishlistHttpException(409, 'WISHLIST_LIMIT_REACHED', 'Your wishlist can contain at most 50 product configurations.'),
  catalogUnavailable: () => new WishlistHttpException(503, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'),
  unavailable: () => new WishlistHttpException(503, 'WISHLIST_UNAVAILABLE', 'Your wishlist is temporarily unavailable. Please try again later.'),
  internal: () => new WishlistHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
