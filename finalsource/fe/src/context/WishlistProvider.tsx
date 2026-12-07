import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { ensureWishlistMembership, getWishlist, type WishlistMutationResult, type WishlistState } from '../api/wishlist';
import { WishlistContext, type WishlistLoadStatus } from './WishlistContext';

function safeErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistState | null>(null);
  const [status, setStatus] = useState<WishlistLoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mutatingVariantId, setMutatingVariantId] = useState<string | null>(null);
  const requestSequence = useRef(0);
  const mutationLock = useRef(false);

  const refreshWishlist = useCallback(async (signal?: AbortSignal): Promise<WishlistState> => {
    const sequence = ++requestSequence.current;
    setStatus('loading');
    setErrorMessage(null);
    try {
      const next = await getWishlist(signal);
      if (!signal?.aborted && sequence === requestSequence.current) {
        setWishlist(next);
        setStatus('ready');
        setErrorMessage(null);
      }
      return next;
    } catch (error: unknown) {
      if (!signal?.aborted && sequence === requestSequence.current) {
        setStatus('error');
        setErrorMessage(safeErrorMessage(error));
      }
      throw error;
    }
  }, []);

  const ensureMembership = useCallback(async (variantId: string, saved: boolean): Promise<WishlistMutationResult> => {
    if (mutationLock.current) throw new Error('A wishlist change is already in progress.');
    mutationLock.current = true;
    setMutatingVariantId(variantId);
    try {
      const result = await ensureWishlistMembership(variantId, saved);
      try {
        await refreshWishlist();
      } catch {
        setErrorMessage('Your wishlist changed, but could not be refreshed. Please retry.');
      }
      return result;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && !error.response) {
        try {
          const reconciled = await refreshWishlist();
          const confirmed = reconciled.items.some((item) => item.variantId === variantId) === saved;
          if (confirmed) return { variantId, saved, itemCount: reconciled.itemCount };
        } catch {
          setStatus('error');
          setErrorMessage('The wishlist change is uncertain. Reload the wishlist before trying again.');
        }
      }
      throw new Error(safeErrorMessage(error));
    } finally {
      mutationLock.current = false;
      setMutatingVariantId(null);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    const controller = new AbortController();
    void refreshWishlist(controller.signal).catch(() => undefined);
    return () => controller.abort();
  }, [refreshWishlist]);

  const value = useMemo(() => ({ wishlist, status, errorMessage, mutatingVariantId, refreshWishlist, ensureMembership }),
    [wishlist, status, errorMessage, mutatingVariantId, refreshWishlist, ensureMembership]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
