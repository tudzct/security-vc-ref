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
}

export interface LoginUser {
  id: number;
  fullName: string;
  email: string;
}

export interface LoginPayload {
  accessToken: string;
  user: LoginUser;
}

export interface RegisterPayload {
  token: string;
  user: LoginUser;
}
