export interface LoginUserResponse {
  id: number;
  fullName: string;
  email: string;
}

export interface LoginResponse {
  accessToken: string;
  user: LoginUserResponse;
}

export interface RegisterResponse {
  token: string;
  user: LoginUserResponse;
}
