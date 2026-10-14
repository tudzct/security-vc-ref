import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchGoals, type GoalsOverview } from '../api/goals';
import { useAuth } from './useAuth';

export function useGoals(refreshIndex = 0) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [goalsData, setGoalsData] = useState<GoalsOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true); setError(null); setGoalsData(null);
      try {
        const data = await fetchGoals(session?.accessToken, controller.signal);
        if (!controller.signal.aborted) setGoalsData(data);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;
        if (axios.isAxiosError(failure) && failure.response?.status === 401) {
          signOut(); navigate('/login', { replace: true });
        } else setError('A system error occurred while loading the target, please try again later.');
      } finally { if (!controller.signal.aborted) setIsLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, [session?.accessToken, signOut, navigate, refreshIndex]);
  return { goalsData, isLoading, error };
}
