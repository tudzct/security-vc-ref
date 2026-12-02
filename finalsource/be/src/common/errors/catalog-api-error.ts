import { HttpException } from '@nestjs/common';

export class CatalogApiError extends HttpException {
  constructor(statusCode: number, readonly safeMessage: string) {
    super({ message: safeMessage }, statusCode);
  }
}
