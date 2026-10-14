import { useEffect, useState } from 'react';
import { fetchUpcomingBills, type UpcomingBill } from '../api/bills';
import { useAuth } from './useAuth';

export function useUpcomingBills() {
  const { session } = useAuth();
  const [bills, setBills] = useState<UpcomingBill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true); setError(null); setBills([]);
      try {
        const data = await fetchUpcomingBills(session?.accessToken, controller.signal);
        if (!controller.signal.aborted) { setBills(data); setError(null); }
      } catch {
        if (!controller.signal.aborted) { setBills([]); setError('Unable to load invoice list. Please try again.'); }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [session?.accessToken]);

  return { bills, isLoading, error };
}
