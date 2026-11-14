import axios from 'axios';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchComparison, setComparisonItem } from '../api/comparison';
import type { Comparison, ComparisonUiError } from '../api/comparison';
import { ComparisonContext } from './comparison-context';
import type { ComparisonContextValue } from './comparison-context';

export function ComparisonProvider({ children }: { readonly children: React.ReactNode }) {
  const [comparison, setComparison] = useState<Comparison>();
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [locked, setLocked] = useState(false);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<ComparisonUiError>();
  const [confirmedMembership, setConfirmedMembership] = useState<Record<string, boolean>>({});
  const sequence = useRef(0);
  const refreshComparison = useCallback(async (): Promise<Comparison | undefined> => {
    const current = ++sequence.current;
    setLoading(true);
    setError(undefined);
    try {
      const next = await fetchComparison();
      if (current === sequence.current) {
        setComparison(next);
        setConfirmedMembership(Object.fromEntries(next.items.map((item) => [item.variantId, true])));
        setLocked(false);
        setStale(false);
      }
      return next;
    } catch (caught: unknown) {
      if (current === sequence.current && !axios.isCancel(caught)) setError(asError(caught));
      return undefined;
    } finally { if (current === sequence.current) setLoading(false); }
  }, []);
  useEffect(() => { void refreshComparison(); }, [refreshComparison]);
  const setIncluded = useCallback(async (variantId: string, included: boolean): Promise<{ refreshFailed: boolean }> => {
    if (mutating || locked) throw { kind: 'service', message: 'Reload comparison before trying again.' } satisfies ComparisonUiError;
    setMutating(true);
    setError(undefined);
    try {
      await setComparisonItem(variantId, included);
      setConfirmedMembership((current) => ({ ...current, [variantId]: included }));
      if (!included) setComparison((current) => current ? { itemCount: Math.max(0, current.itemCount - (current.items.some((item) => item.variantId === variantId) ? 1 : 0)), items: current.items.filter((item) => item.variantId !== variantId) } : current);
      const refreshed = await refreshComparison();
      if (!refreshed) { setStale(true); return { refreshFailed: true }; }
      return { refreshFailed: false };
    } catch (caught: unknown) {
      const mapped = asError(caught);
      setError(mapped);
      if (mapped.uncertainMutation) setLocked(true);
      throw mapped;
    } finally { setMutating(false); }
  }, [locked, mutating, refreshComparison]);
  const value = useMemo<ComparisonContextValue>(() => ({ comparison, loading, mutating, locked, stale, error, isIncluded: (variantId) => confirmedMembership[variantId] === true, refreshComparison, setIncluded }), [comparison, confirmedMembership, error, loading, locked, mutating, refreshComparison, setIncluded, stale]);
  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}
function asError(value: unknown): ComparisonUiError { return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value ? value as ComparisonUiError : { kind: 'shape', message: 'Unable to load product comparison. Please try again.' }; }
