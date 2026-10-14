import { createContext } from 'react';
import type { LoginResult } from '../api/auth';
export interface AuthContextValue {
  session: LoginResult | null;
  signIn: (result: LoginResult, rememberMe: boolean) => void;
  signOut: () => void;
}
export const AuthContext = createContext<AuthContextValue | null>(null);
