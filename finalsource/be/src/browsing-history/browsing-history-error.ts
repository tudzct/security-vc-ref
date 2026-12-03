import { HttpException } from '@nestjs/common';

export type BrowsingHistoryErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'PRODUCT_NOT_FOUND'
  | 'HISTORY_CHANGED'
  | 'CATALOG_UNAVAILABLE'
  | 'HISTORY_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export class BrowsingHistoryError extends HttpException {
  constructor(
    status: number,
    readonly code: BrowsingHistoryErrorCode,
    readonly safeMessage: string,
    readonly errors?: Record<string, string[]>,
  ) {
    super({ code, message: safeMessage, ...(errors ? { errors } : {}) }, status);
  }
}

export function historyError(
  status: number,
  code: BrowsingHistoryErrorCode,
  message: string,
  errors?: Record<string, string[]>,
): BrowsingHistoryError {
  return new BrowsingHistoryError(status, code, message, errors);
}
