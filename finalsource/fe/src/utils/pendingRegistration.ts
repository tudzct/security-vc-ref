import type { PendingRegistrationData } from '../api/auth';

const storageKey = 'clicon.pendingRegistration';

export type StoredPendingRegistration = Pick<PendingRegistrationData, 'registrationId' | 'email' | 'expiresAt' | 'resendAvailableAt'>;

export function savePendingRegistration(value: StoredPendingRegistration): void {
  sessionStorage.setItem(storageKey, JSON.stringify(value));
}

export function readPendingRegistration(): StoredPendingRegistration | null {
  const raw = sessionStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const candidate = value as Partial<StoredPendingRegistration>;
    if (typeof candidate.registrationId !== 'string' || typeof candidate.email !== 'string' || typeof candidate.expiresAt !== 'string' || typeof candidate.resendAvailableAt !== 'string') return null;
    if (!Number.isFinite(Date.parse(candidate.expiresAt)) || !Number.isFinite(Date.parse(candidate.resendAvailableAt))) return null;
    return candidate as StoredPendingRegistration;
  } catch {
    return null;
  }
}

export function clearPendingRegistration(): void {
  sessionStorage.removeItem(storageKey);
}
