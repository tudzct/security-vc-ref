import { HttpException } from '@nestjs/common';

export class AccountAddressHttpException extends HttpException {
  constructor(status: number, public readonly code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const accountAddressError = {
  validation: (errors?: Record<string, string[]>) => new AccountAddressHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unauthenticated: () => new AccountAddressHttpException(401, 'UNAUTHENTICATED', 'You must sign in to continue.'),
  changed: () => new AccountAddressHttpException(409, 'ADDRESS_CHANGED', 'This address changed elsewhere. Reload it before saving again.'),
  unsupportedLocation: () => new AccountAddressHttpException(422, 'ADDRESS_LOCATION_UNSUPPORTED', 'This location is outside the supported address area.'),
  unavailable: () => new AccountAddressHttpException(503, 'ADDRESS_SERVICE_UNAVAILABLE', 'Saved addresses are temporarily unavailable. Please try again later.'),
};
