import { createContext, useContext } from 'react';
import type { Comparison, SafeComparisonError } from '../api/comparison';

export interface ComparisonMutationOutcome { readonly message: string; readonly refreshError: SafeComparisonError | null }
export interface ComparisonContextValue {
  readonly comparison: Comparison | null;
  readonly loading: boolean;
  readonly error: SafeComparisonError | null;
  readonly pendingVariantId: string | null;
  readonly reconciliationRequired: boolean;
  readonly refresh: () => Promise<void>;
  readonly setIncluded: (variantId: string, included: boolean) => Promise<ComparisonMutationOutcome>;
  readonly isIncluded: (variantId: string) => boolean;
}

export const ComparisonContext = createContext<ComparisonContextValue | null>(null);

export function useComparison(): ComparisonContextValue {
  const value = useContext(ComparisonContext);
  if (!value) throw new Error('useComparison must be used inside ComparisonProvider');
  return value;
}
