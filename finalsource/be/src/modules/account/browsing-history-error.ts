import { HttpException } from '@nestjs/common';

export class BrowsingHistoryHttpException extends HttpException {
  constructor(status: number, public readonly code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const browsingHistoryError = {
  validation: (errors?: Record<string, string[]>) => new BrowsingHistoryHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unauthenticated: () => new BrowsingHistoryHttpException(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  productNotFound: () => new BrowsingHistoryHttpException(404, 'PRODUCT_NOT_FOUND', 'This product is not available.'),
  changed: () => new BrowsingHistoryHttpException(409, 'HISTORY_CHANGED', 'Your browsing history changed. Reload to see the latest entries.'),
  catalogUnavailable: () => new BrowsingHistoryHttpException(503, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'),
  unavailable: () => new BrowsingHistoryHttpException(503, 'HISTORY_UNAVAILABLE', 'Browsing history is temporarily unavailable. Please try again later.'),
  internal: () => new BrowsingHistoryHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
