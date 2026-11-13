const storageKey = 'clicon_unresolved_checkout';

export interface UnresolvedCheckout {
  quoteId: string;
  startedAt: string;
}

export function saveUnresolvedCheckout(quoteId: string): void {
  localStorage.setItem(storageKey, JSON.stringify({ quoteId, startedAt: new Date().toISOString() } satisfies UnresolvedCheckout));
}

export function readUnresolvedCheckout(): UnresolvedCheckout | null {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === 'object' && value !== null && 'quoteId' in value && 'startedAt' in value
      && typeof value.quoteId === 'string' && typeof value.startedAt === 'string') return value as UnresolvedCheckout;
  } catch {
    return null;
  }
  return null;
}

export function clearUnresolvedCheckout(quoteId?: string): void {
  if (!quoteId || readUnresolvedCheckout()?.quoteId === quoteId) localStorage.removeItem(storageKey);
}
