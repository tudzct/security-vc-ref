import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import type { LoginResult } from '../api/auth';
import { clearLogin, persistLogin, restoreLogin, expiryOf } from '../utils/authStorage';
import { AuthContext } from './authContext';
export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<LoginResult | null>(restoreLogin);
  const signIn = useCallback((result: LoginResult, rememberMe: boolean) => { persistLogin(result, rememberMe); setSession(result); }, []);
  const signOut = useCallback(() => { clearLogin(); setSession(null); }, []);
  useEffect(() => {
    if (!session) return;
    const expiry = expiryOf(session.accessToken);
    const timeout = window.setTimeout(signOut, Math.min(Math.max(0, (expiry ?? 0) - Date.now()), 2147483647));
    return () => window.clearTimeout(timeout);
  }, [session, signOut]);
  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
