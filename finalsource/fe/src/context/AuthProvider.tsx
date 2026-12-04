import { useCallback, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import type { AuthState } from './AuthContext';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: PropsWithChildren) {
  const [auth, setAuthState] = useState<AuthState>(null);
  const setAuth = useCallback((value: AuthState) => setAuthState(value), []);
  const clearAuth = useCallback(() => setAuthState(null), []);
  const value = useMemo(() => ({ auth, setAuth, clearAuth }), [auth, setAuth, clearAuth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
