import { HttpException } from '@nestjs/common';

export class BlogApiError extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    readonly safeMessage: string,
  ) {
    super({ code, message: safeMessage }, status);
  }
}

export const blogValidationError = (): BlogApiError =>
  new BlogApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');

export const blogUnavailableError = (): BlogApiError =>
  new BlogApiError(503, 'BLOG_UNAVAILABLE', 'Blog content is temporarily unavailable. Please try again later.');
