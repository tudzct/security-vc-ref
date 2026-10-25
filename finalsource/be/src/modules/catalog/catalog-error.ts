import { HttpException } from '@nestjs/common';

export class CatalogHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const catalogError = {
  validation: (errors: Record<string, string[]>) => new CatalogHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unavailable: () => new CatalogHttpException(503, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'),
  internal: () => new CatalogHttpException(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'),
};
