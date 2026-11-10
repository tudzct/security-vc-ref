import { HttpException } from '@nestjs/common';

export class BlogHttpException extends HttpException {
  constructor(status: number, code: string, message: string, errors?: Record<string, string[]>) {
    super({ code, message, ...(errors ? { errors } : {}) }, status);
  }
}

export const blogError = {
  validation: (errors: Record<string, string[]>) => new BlogHttpException(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors),
  notFound: () => new BlogHttpException(404, 'ARTICLE_NOT_FOUND', 'This article is not available.'),
  unavailable: () => new BlogHttpException(503, 'BLOG_UNAVAILABLE', 'Blog content is temporarily unavailable. Please try again later.'),
};
