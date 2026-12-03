import { HttpException } from '@nestjs/common';

export class TrackingApiError extends HttpException {
  constructor(status: number, readonly safeMessage: string) {
    super(safeMessage, status);
  }
}
