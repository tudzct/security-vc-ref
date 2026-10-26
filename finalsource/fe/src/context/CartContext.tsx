import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { addCartItem, loadCart, replaceCart, toSafeCartError, type Cart, type SafeCartError } from '../api/cart';

interface CartContextValue {
  readonly cart: Cart | null; readonly loading: boolean; readonly error: SafeCartError | null;
  readonly addItem: (variantId: string, quantity: number) => Promise<void>;
  readonly addItemFresh: (variantId: string) => Promise<void>;
  readonly saveItems: (items: Array<{ variantId: string; quantity: number }>) => Promise<void>;
  readonly refresh: () => Promise<void>;
}
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState<SafeCartError | null>(null);
  const refresh = useCallback(async () => {
    setLoading(true); setError(null);
    try { const response = await loadCart(); setCart(response.data.cart); }
    catch (caught: unknown) { setError(toSafeCartError(caught)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const addItem = useCallback(async (variantId: string, quantity: number) => {
    setError(null);
    try { const response = await addCartItem(variantId, quantity, cart?.revision ?? 0); setCart(response.data.cart); }
    catch (caught: unknown) { const safe = toSafeCartError(caught); setError(safe); if (safe.code === 'CART_CHANGED') await refresh(); throw safe; }
  }, [cart?.revision, refresh]);
  const addItemFresh = useCallback(async (variantId: string) => {
    setError(null);
    try {
      const current = await loadCart();
      setCart(current.data.cart);
      const response = await addCartItem(variantId, 1, current.data.cart.revision);
      setCart(response.data.cart);
    } catch (caught: unknown) {
      const safe = toSafeCartError(caught);
      setError(safe);
      if (safe.code === 'CART_CHANGED' || safe.code === 'NETWORK_ERROR') await refresh();
      throw safe;
    }
  }, [refresh]);
  const saveItems = useCallback(async (items: Array<{ variantId: string; quantity: number }>) => {
    if (!cart) return; setLoading(true); setError(null);
    try { const response = await replaceCart(items, cart.revision); setCart(response.data.cart); }
    catch (caught: unknown) { const safe = toSafeCartError(caught); setError(safe); if (safe.code === 'CART_CHANGED') await refresh(); throw safe; }
    finally { setLoading(false); }
  }, [cart, refresh]);
  const value = useMemo(() => ({ cart, loading, error, addItem, addItemFresh, saveItems, refresh }), [cart, loading, error, addItem, addItemFresh, saveItems, refresh]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue { const value = useContext(CartContext); if (!value) throw new Error('useCart must be used inside CartProvider'); return value; }
