import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { includeComparisonItem, loadComparison, removeComparisonItem, toSafeComparisonError, type Comparison, type SafeComparisonError } from '../api/comparison';
import { ComparisonContext, type ComparisonContextValue, type ComparisonMutationOutcome } from './comparison-store';

export function ComparisonProvider({ children }: { readonly children: ReactNode }) {
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [confirmedIds, setConfirmedIds] = useState<ReadonlySet<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<SafeComparisonError | null>(null);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const [reconciliationRequired, setReconciliationRequired] = useState(false);
  const latestLoad = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++latestLoad.current;
    setLoading(true);
    setError(null);
    try {
      const response = await loadComparison();
      if (requestId !== latestLoad.current) return;
      setComparison(response.data.comparison);
      setConfirmedIds(new Set(response.data.comparison.items.map((item) => item.variantId)));
      setReconciliationRequired(false);
    } catch (caught: unknown) {
      if (requestId === latestLoad.current) setError(toSafeComparisonError(caught));
      throw caught;
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh().catch(() => undefined); }, [refresh]);

  const setIncluded = useCallback(async (variantId: string, included: boolean): Promise<ComparisonMutationOutcome> => {
    if (pendingVariantId !== null || reconciliationRequired) throw { code: 'MUTATION_PENDING', message: 'Resolve the current comparison action before trying again.', fieldErrors: {}, noResponse: false } satisfies SafeComparisonError;
    setPendingVariantId(variantId);
    setError(null);
    try {
      const response = included ? await includeComparisonItem(variantId) : await removeComparisonItem(variantId);
      setConfirmedIds((current) => { const next = new Set(current); if (included) next.add(variantId); else next.delete(variantId); return next; });
      if (!included) setComparison((current) => current ? { itemCount: current.items.filter((item) => item.variantId !== variantId).length, items: current.items.filter((item) => item.variantId !== variantId) } : current);
      try {
        await refresh();
        return { message: response.message, refreshError: null };
      } catch (caught: unknown) {
        const refreshError = toSafeComparisonError(caught);
        setError(refreshError);
        return { message: response.message, refreshError };
      }
    } catch (caught: unknown) {
      const safe = toSafeComparisonError(caught, 'Unable to update product comparison. Please try again.');
      setError(safe);
      if (safe.noResponse) {
        setReconciliationRequired(true);
        try { await refresh(); } catch { /* retry keeps the affected resource blocked */ }
      }
      throw safe;
    } finally {
      setPendingVariantId(null);
    }
  }, [pendingVariantId, reconciliationRequired, refresh]);

  const value = useMemo<ComparisonContextValue>(() => ({ comparison, loading, error, pendingVariantId, reconciliationRequired, refresh, setIncluded, isIncluded: (variantId) => confirmedIds.has(variantId) }), [comparison, loading, error, pendingVariantId, reconciliationRequired, refresh, setIncluded, confirmedIds]);
  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}
