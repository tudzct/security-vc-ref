export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
  code?: string;
  errors?: Record<string, string[]>;
  retryAfterSeconds?: number;
}
