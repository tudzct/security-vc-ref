import { createContext } from 'react';
import type { Comparison, ComparisonUiError } from '../api/comparison';

export interface ComparisonContextValue {
  comparison?: Comparison;
  loading: boolean;
  mutating: boolean;
  locked: boolean;
  stale: boolean;
  error?: ComparisonUiError;
  isIncluded: (variantId: string) => boolean;
  refreshComparison: () => Promise<Comparison | undefined>;
  setIncluded: (variantId: string, included: boolean) => Promise<{ refreshFailed: boolean }>;
}

export const ComparisonContext = createContext<ComparisonContextValue | undefined>(undefined);
