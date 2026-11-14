import { useContext } from 'react';
import { ComparisonContext } from '../context/comparison-context';
import type { ComparisonContextValue } from '../context/comparison-context';

export function useComparison(): ComparisonContextValue {
  const value = useContext(ComparisonContext);
  if (!value) throw new Error('useComparison must be used inside ComparisonProvider');
  return value;
}
