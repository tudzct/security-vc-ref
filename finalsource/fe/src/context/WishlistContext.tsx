import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { readWishlist, setWishlistItem } from '../api/wishlist';
import type { Wishlist } from '../api/wishlist';

type Value = { wishlist: Wishlist | null; loading: boolean; busy: boolean; error: string; stale: boolean; refresh: () => Promise<boolean>; change: (id: string, saved: boolean) => Promise<boolean> };
const Context = createContext<Value | null>(null);
const network = 'Unable to connect. Please check your connection and try again.';
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null); const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [stale, setStale] = useState(false);
  const sequence = useRef(0); const locked = useRef(false);
  const refresh = useCallback(async () => {
    const n = ++sequence.current; setLoading(true);
    try { const result = await readWishlist(); if (n === sequence.current) { setWishlist(result); setError(''); setStale(false); } return true; }
    catch (e: unknown) { if (n === sequence.current) { setStale(true); setError(axios.isAxiosError(e) && !e.response ? network : 'Unable to load your wishlist. Please try again.'); } return false; }
    finally { if (n === sequence.current) setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); return () => { sequence.current += 1; }; }, [refresh]);
  const change = async (id: string, saved: boolean): Promise<boolean> => {
    if (locked.current || stale || loading || !wishlist) return false;
    locked.current = true; setBusy(true); setError(''); ++sequence.current;
    try {
      await setWishlistItem(id, saved);
      const loaded = await refresh(); if (!loaded) setError('The change was saved, but the wishlist could not be refreshed.');
      return true;
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response) { const data = e.response.data as { message?: string }; setError(data.message ?? 'Unable to complete your request. Please try again later.'); }
      else { setError(network); setStale(true); if (!await refresh()) setError(network); }
      return false;
    } finally { locked.current = false; setBusy(false); }
  };
  return <Context.Provider value={{ wishlist, loading, busy, error, stale, refresh, change }}>{children}</Context.Provider>;
}
export function useWishlist(): Value { const value = useContext(Context); if (!value) throw new Error('WishlistProvider missing'); return value; }
