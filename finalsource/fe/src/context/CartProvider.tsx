import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { getCart, type CartState } from '../api/cart';
import { CartContext, type CartLoadStatus } from './CartContext';

function safeErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCartState] = useState<CartState | null>(null);
  const [status, setStatus] = useState<CartLoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mutationBlocked, setMutationBlocked] = useState(false);

  const setCart = useCallback((nextCart: CartState) => {
    setCartState(nextCart);
    setStatus('ready');
    setErrorMessage(null);
    setMutationBlocked(false);
  }, []);

  const refreshCart = useCallback(async (signal?: AbortSignal): Promise<CartState> => {
    setStatus('loading');
    setErrorMessage(null);
    try {
      const nextCart = await getCart(signal);
      if (signal?.aborted) return nextCart;
      setCart(nextCart);
      return nextCart;
    } catch (error: unknown) {
      if (!signal?.aborted) {
        setStatus('error');
        setErrorMessage(safeErrorMessage(error));
      }
      throw error;
    }
  }, [setCart]);

  useEffect(() => {
    const controller = new AbortController();
    void refreshCart(controller.signal).catch(() => undefined);
    return () => controller.abort();
  }, [refreshCart]);

  const value = useMemo(() => ({
    cart, status, errorMessage, mutationBlocked, refreshCart, setCart, setMutationBlocked,
  }), [cart, status, errorMessage, mutationBlocked, refreshCart, setCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
