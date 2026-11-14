import axios from 'axios';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchWishlist, setWishlistItem } from '../api/wishlist';
import type { Wishlist, WishlistUiError } from '../api/wishlist';

interface WishlistContextValue {
  wishlist?: Wishlist;
  loading: boolean;
  mutating: boolean;
  error?: WishlistUiError;
  refreshWishlist: () => Promise<Wishlist | undefined>;
  setSaved: (variantId: string, saved: boolean) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { readonly children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Wishlist>();
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState<WishlistUiError>();
  const sequence = useRef(0);
  const refreshWishlist = useCallback(async (): Promise<Wishlist | undefined> => {
    const current = ++sequence.current;
    setLoading(true);
    setError(undefined);
    try {
      const next = await fetchWishlist();
      if (current === sequence.current) setWishlist(next);
      return next;
    } catch (caught: unknown) {
      if (current === sequence.current && !axios.isCancel(caught)) setError(asError(caught));
      return undefined;
    } finally { if (current === sequence.current) setLoading(false); }
  }, []);
  useEffect(() => { void refreshWishlist(); }, [refreshWishlist]);
  const setSaved = useCallback(async (variantId: string, saved: boolean) => {
    setMutating(true);
    setError(undefined);
    try { await setWishlistItem(variantId, saved); await refreshWishlist(); }
    catch (caught: unknown) { const mapped = asError(caught); setError(mapped); throw mapped; }
    finally { setMutating(false); }
  }, [refreshWishlist]);
  const value = useMemo(() => ({ wishlist, loading, mutating, error, refreshWishlist, setSaved }), [error, loading, mutating, refreshWishlist, setSaved, wishlist]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist must be used inside WishlistProvider');
  return value;
}
function asError(value: unknown): WishlistUiError { return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value ? value as WishlistUiError : { kind: 'shape', message: 'Unable to load your wishlist. Please try again.' }; }
