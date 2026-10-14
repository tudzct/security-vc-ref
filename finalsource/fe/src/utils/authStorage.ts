import type { LoginResult } from '../api/auth';
const key = 'finebank.login';
export function expiryOf(token: string): number | null {
  try {
    const segment = token.split('.')[1];
    const encoded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const payload: unknown = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=')));
    return typeof payload === 'object' && payload !== null && 'exp' in payload && typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch { return null; }
}
export function isCurrentLogin(value: unknown): value is LoginResult {
  if (typeof value !== 'object' || value === null || !('accessToken' in value) || !('user' in value)) return false;
  if (typeof value.accessToken !== 'string' || typeof value.user !== 'object' || value.user === null) return false;
  const user = value.user;
  if (!('id' in user) || typeof user.id !== 'number' || !('fullName' in user) || typeof user.fullName !== 'string' || !('email' in user) || typeof user.email !== 'string') return false;
  const expiry = expiryOf(value.accessToken);
  return expiry !== null && expiry > Date.now();
}
export function clearLogin(): void { localStorage.removeItem(key); sessionStorage.removeItem(key); }
export function persistLogin(result: LoginResult, rememberMe: boolean): void {
  const target = rememberMe ? localStorage : sessionStorage;
  const other = rememberMe ? sessionStorage : localStorage;
  target.setItem(key, JSON.stringify(result));
  other.removeItem(key);
}
export function restoreLogin(): LoginResult | null {
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const value: unknown = JSON.parse(raw);
      if (isCurrentLogin(value)) return value;
      storage.removeItem(key);
    } catch { storage.removeItem(key); }
  }
  return null;
}
