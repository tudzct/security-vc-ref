import { HttpException } from '@nestjs/common';

export class WishlistError extends HttpException {
  constructor(status: number, code: string, message: string) {
    super({ code, message }, status);
  }
}
