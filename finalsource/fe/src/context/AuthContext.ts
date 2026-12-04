import { createContext } from 'react';
import type { AuthSession, AuthenticatedUser } from '../api/auth';

export type AuthState = { user: AuthenticatedUser; session: AuthSession } | null;
export type AuthContextValue = { auth: AuthState; setAuth: (value: AuthState) => void; clearAuth: () => void };

export const AuthContext = createContext<AuthContextValue | null>(null);
