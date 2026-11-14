import axios from 'axios';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addCartItem, fetchCart, replaceCart } from '../api/cart';
import type { Cart, CartUiError } from '../api/cart';

interface CartContextValue {
  cart?: Cart;
  loading: boolean;
  mutating: boolean;
  error?: CartUiError;
  refreshCart: () => Promise<Cart | undefined>;
  addItem: (variantId: string, quantity: number, expectedRevision?: number) => Promise<Cart>;
  saveDraft: (items: Array<{ variantId: string; quantity: number }>) => Promise<Cart>;
  clearError: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { readonly children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>();
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState<CartUiError>();
  const sequence = useRef(0);

  const refreshCart = useCallback(async (): Promise<Cart | undefined> => {
    const current = ++sequence.current;
    setLoading(true);
    setError(undefined);
    try {
      const next = await fetchCart();
      if (current === sequence.current) setCart(next);
      return next;
    } catch (caught: unknown) {
      if (current === sequence.current && !axios.isCancel(caught)) setError(asCartError(caught));
      return undefined;
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void refreshCart(); }, [refreshCart]);

  const addItem = useCallback(async (variantId: string, quantity: number, expectedRevision?: number): Promise<Cart> => {
    if (!cart) throw { kind: 'service', message: 'Load your cart before adding an item.' } satisfies CartUiError;
    setMutating(true);
    setError(undefined);
    try {
      const next = await addCartItem({ variantId, quantity, expectedRevision: expectedRevision ?? cart.revision });
      setCart(next);
      return next;
    } catch (caught: unknown) {
      const mapped = asCartError(caught);
      setError(mapped);
      throw mapped;
    } finally {
      setMutating(false);
    }
  }, [cart]);

  const saveDraft = useCallback(async (items: Array<{ variantId: string; quantity: number }>): Promise<Cart> => {
    if (!cart) throw { kind: 'service', message: 'Load your cart before saving changes.' } satisfies CartUiError;
    setMutating(true);
    setError(undefined);
    try {
      const next = await replaceCart({ expectedRevision: cart.revision, items });
      setCart(next);
      return next;
    } catch (caught: unknown) {
      const mapped = asCartError(caught);
      setError(mapped);
      throw mapped;
    } finally {
      setMutating(false);
    }
  }, [cart]);

  const value = useMemo<CartContextValue>(() => ({
    cart, loading, mutating, error, refreshCart, addItem, saveDraft, clearError: () => setError(undefined),
  }), [addItem, cart, error, loading, mutating, refreshCart, saveDraft]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
function asCartError(value: unknown): CartUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
    ? value as CartUiError : { kind: 'shape', message: 'Unable to load your cart. Please try again.' };
}
