import { HttpException } from '@nestjs/common';

export class HelpHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const helpError = {
  validation: (errors: Record<string, string[]>) =>
    new HelpHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  unavailable: () =>
    new HelpHttpException(503, 'HELP_UNAVAILABLE', 'Help content is temporarily unavailable. Please try again later.'),
};
