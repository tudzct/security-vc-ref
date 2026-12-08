import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { changeComparison, readComparison } from '../api/comparison';
import type { Comparison } from '../api/comparison';
import { ComparisonContext } from './comparisonState';

const network = 'Unable to connect. Please check your connection and try again.';
export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
  const [stale, setStale] = useState(false); const [error, setError] = useState('');
  const [confirmedMembership, setConfirmedMembership] = useState<Record<string, boolean>>({});
  const sequence = useRef(0); const locked = useRef(false);
  const refresh = useCallback(async () => {
    const id = ++sequence.current; setLoading(true);
    try { const value = await readComparison(); if (id === sequence.current) { setComparison(value); setConfirmedMembership({}); setStale(false); setError(''); } return true; }
    catch (error: unknown) { if (id === sequence.current) { setStale(true); setError(axios.isAxiosError(error) && !error.response ? network : 'Unable to load product comparison. Please try again.'); } return false; }
    finally { if (id === sequence.current) setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); return () => { sequence.current += 1; }; }, [refresh]);
  const change = async (id: string, included: boolean): Promise<boolean> => {
    if (locked.current || stale || loading || !comparison) return false;
    locked.current = true; setBusy(true); setError(''); ++sequence.current;
    try {
      await changeComparison(id, included);
      const loaded = await refresh();
      if (!loaded) {
        setConfirmedMembership((current) => ({ ...current, [id]: included }));
        if (!included) setComparison((current) => {
          if (!current) return current;
          const items = current.items.filter((item) => item.variantId !== id);
          return { items, itemCount: items.length };
        });
        setError('The change was saved, but the comparison could not be refreshed.');
      }
      return true;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) setError(String((error.response.data as { message?: string }).message ?? 'Unable to complete your request. Please try again later.'));
      else { setStale(true); setError(network); if (!await refresh()) setError(network); }
      return false;
    } finally { locked.current = false; setBusy(false); }
  };
  return <ComparisonContext.Provider value={{ comparison, confirmedMembership, loading, busy, stale, error, refresh, change }}>{children}</ComparisonContext.Provider>;
}
