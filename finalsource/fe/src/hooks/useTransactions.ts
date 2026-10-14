import { useCallback, useEffect, useRef, useState } from 'react';
import { getTransactions, type Transaction, type TransactionTab } from '../api/transactions';

export function useTransactions(accessToken: string | undefined) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<TransactionTab>('All');
  const [pagination, setPagination] = useState({ offset: 0, limit: 10, hasMore: false });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const nextOffset = useRef(0);

  const fetchTransactions = useCallback(async (loadMore = false): Promise<void> => {
    if (loadMore && request.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const offset = loadMore ? nextOffset.current : 0;
    setIsLoading(true);
    setError(null);
    try {
      const result = await getTransactions(activeTab, 10, offset, accessToken, controller.signal);
      if (controller.signal.aborted || request.current !== controller) return;
      setTransactions((previous) => loadMore ? [...previous, ...result.data] : result.data);
      nextOffset.current = offset + result.data.length;
      setPagination({ offset: nextOffset.current, limit: 10, hasMore: result.hasMore });
    } catch {
      if (!controller.signal.aborted && request.current === controller) {
        setError('Could not load transaction list. Please try again.');
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setIsLoading(false);
      }
    }
  }, [activeTab, accessToken]);

  useEffect(() => {
    nextOffset.current = 0;
    setTransactions([]);
    setPagination({ offset: 0, limit: 10, hasMore: false });
    void fetchTransactions();
    return () => { request.current?.abort(); request.current = null; };
  }, [fetchTransactions]);

  return { transactions, activeTab, setActiveTab, pagination, isLoading, error, fetchTransactions };
}
