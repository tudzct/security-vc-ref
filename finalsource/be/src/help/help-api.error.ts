import { HttpException } from '@nestjs/common';

export class HelpApiError extends HttpException {
  constructor(status: number, readonly safeMessage: string) {
    super(safeMessage, status);
  }
}
