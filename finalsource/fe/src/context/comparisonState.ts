import { createContext, useContext } from 'react';
import type { Comparison } from '../api/comparison';

export type ComparisonContextValue = { comparison: Comparison | null; confirmedMembership: Record<string, boolean>; loading: boolean; busy: boolean; stale: boolean; error: string; refresh: () => Promise<boolean>; change: (id: string, included: boolean) => Promise<boolean> };
export const ComparisonContext = createContext<ComparisonContextValue | null>(null);

export function useComparison(): ComparisonContextValue {
  const value = useContext(ComparisonContext);
  if (!value) throw new Error('ComparisonProvider missing');
  return value;
}
