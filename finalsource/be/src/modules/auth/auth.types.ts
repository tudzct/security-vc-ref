export interface LoginResult {
  accessToken: string;
  user: { id: number; fullName: string; email: string };
}
