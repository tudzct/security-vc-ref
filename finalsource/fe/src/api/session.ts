import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface SessionData { user: { id: string; fullName: string; email: string; status: string; emailVerified: boolean }; session: { expiresAt: string } }
function valid(value: unknown): value is SessionData {
  if (!value || typeof value !== 'object' || !('user' in value) || !('session' in value)) return false;
  const { user, session } = value as { user: unknown; session: unknown };
  if (!user || typeof user !== 'object' || !session || typeof session !== 'object') return false;
  const u = user as Record<string, unknown>; const s = session as Record<string, unknown>;
  return typeof u.id === 'string' && typeof u.fullName === 'string' && typeof u.email === 'string' && u.status === 'ACTIVE' && u.emailVerified === true && typeof s.expiresAt === 'string' && Number.isFinite(Date.parse(s.expiresAt));
}
export async function currentSession(signal?: AbortSignal): Promise<SessionData> {
  const response=await httpClient.get<ApiSuccess<SessionData>>('/v1/auth/session',{withCredentials:true, signal});
  if (response.status!==200 || response.data?.success!==true || !valid(response.data.data)) throw new Error('Malformed response');
  return response.data.data;
}
export async function signIn(email: string,password: string): Promise<void> {
  const response=await httpClient.post<ApiSuccess<SessionData>>('/v1/auth/login',{email,password},{withCredentials:true});
  if (response.status!==200 || response.data?.success!==true || !valid(response.data.data)) throw new Error('Malformed response');
}
