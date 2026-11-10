import { HttpException } from '@nestjs/common';

export class ComparisonHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const comparisonError = {
  validation: (errors: Record<string, string[]>) => new ComparisonHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  variantNotFound: () => new ComparisonHttpException(404, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'),
  limitReached: () => new ComparisonHttpException(409, 'COMPARISON_LIMIT_REACHED', 'You can compare at most 3 product configurations. Remove one before adding another.'),
  catalogUnavailable: () => new ComparisonHttpException(503, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'),
  unavailable: () => new ComparisonHttpException(503, 'COMPARISON_UNAVAILABLE', 'Product comparison is temporarily unavailable. Please try again later.'),
  internal: () => new ComparisonHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
