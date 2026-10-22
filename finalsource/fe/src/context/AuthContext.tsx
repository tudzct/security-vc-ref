import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AuthenticatedSessionData } from '../api/auth';

interface AuthContextValue {
  readonly session: AuthenticatedSessionData | null;
  readonly setAuthenticated: (session: AuthenticatedSessionData) => void;
  readonly clearAuthentication: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [session, setSession] = useState<AuthenticatedSessionData | null>(null);
  const setAuthenticated = useCallback((value: AuthenticatedSessionData) => setSession(value), []);
  const clearAuthentication = useCallback(() => setSession(null), []);
  const value = useMemo(() => ({ session, setAuthenticated, clearAuthentication }), [session, setAuthenticated, clearAuthentication]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The provider and its colocated hook intentionally share this small context module.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
