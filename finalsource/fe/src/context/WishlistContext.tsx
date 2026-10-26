import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadWishlist, removeWishlistItem, saveWishlistItem, toSafeWishlistError, type SafeWishlistError, type Wishlist } from '../api/wishlist';

interface WishlistMutationOutcome { readonly message: string; readonly refreshError: SafeWishlistError | null }
interface WishlistContextValue {
  readonly wishlist: Wishlist | null;
  readonly loading: boolean;
  readonly error: SafeWishlistError | null;
  readonly pendingVariantId: string | null;
  readonly refresh: () => Promise<void>;
  readonly setSaved: (variantId: string, saved: boolean) => Promise<WishlistMutationOutcome>;
  readonly isSaved: (variantId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { readonly children: ReactNode }) {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<SafeWishlistError | null>(null);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const latestLoad = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++latestLoad.current;
    setLoading(true);
    setError(null);
    try {
      const response = await loadWishlist();
      if (requestId === latestLoad.current) setWishlist(response.data.wishlist);
    } catch (caught: unknown) {
      if (requestId === latestLoad.current) {
        setWishlist(null);
        setError(toSafeWishlistError(caught));
      }
      throw caught;
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh().catch(() => undefined); }, [refresh]);

  const setSaved = useCallback(async (variantId: string, saved: boolean): Promise<WishlistMutationOutcome> => {
    if (pendingVariantId !== null) throw { code: 'MUTATION_PENDING', message: 'Wait for the current wishlist action to finish.', fieldErrors: {}, noResponse: false } satisfies SafeWishlistError;
    setPendingVariantId(variantId);
    setError(null);
    try {
      const response = saved ? await saveWishlistItem(variantId) : await removeWishlistItem(variantId);
      try {
        await refresh();
        return { message: response.message, refreshError: null };
      } catch (caught: unknown) {
        const refreshError = toSafeWishlistError(caught);
        setError(refreshError);
        return { message: response.message, refreshError };
      }
    } catch (caught: unknown) {
      const safe = toSafeWishlistError(caught, 'Unable to update your wishlist. Please try again.');
      setError(safe);
      if (safe.noResponse) {
        try { await refresh(); } catch { /* controls remain disabled by the retained load error */ }
      }
      throw safe;
    } finally {
      setPendingVariantId(null);
    }
  }, [pendingVariantId, refresh]);

  const savedIds = useMemo(() => new Set(wishlist?.items.map((item) => item.variantId) ?? []), [wishlist]);
  const value = useMemo<WishlistContextValue>(() => ({ wishlist, loading, error, pendingVariantId, refresh, setSaved, isSaved: (variantId) => savedIds.has(variantId) }), [wishlist, loading, error, pendingVariantId, refresh, setSaved, savedIds]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist must be used inside WishlistProvider');
  return value;
}
