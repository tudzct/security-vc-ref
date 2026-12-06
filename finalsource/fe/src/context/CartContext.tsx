import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { addCartItem, readCart, replaceCart } from '../api/cart';
import type { Cart, CartLine } from '../api/cart';

type CartContextValue = { cart: Cart | null; loading: boolean; busy: boolean; error: string; uncertain: boolean; priceChanged: boolean; refresh: () => Promise<Cart | null>; add: (id: string, quantity: number, refreshAfterRejection?: () => Promise<boolean>) => Promise<boolean>; save: (lines: CartLine[], revision: number) => Promise<boolean> };
const Context = createContext<CartContextValue | null>(null);
const networkError = 'Unable to connect. Please check your connection and try again.';
const uncertainError = 'We could not confirm the cart change. Reload your cart before trying again.';
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
  const [error, setError] = useState(''); const [uncertain, setUncertain] = useState(false);
  const [priceChanged, setPriceChanged] = useState(false); const previous = useRef<Cart | null>(null);
  const sequence = useRef(0); const locked = useRef(false);
  const accept = useCallback((next: Cart) => {
    const old = previous.current;
    const changed = !!old && next.items.some((item) => {
      const prior = old.items.find((entry) => entry.variantId === item.variantId);
      return prior && prior.unitPrice !== null && item.unitPrice !== null && prior.unitPrice !== item.unitPrice;
    });
    previous.current = next; setPriceChanged(changed); setCart(next);
  }, []);
  const refresh = useCallback(async () => {
    const id = ++sequence.current; setLoading(true);
    try { const value = await readCart(); if (id === sequence.current) { accept(value); setError(''); setUncertain(false); } return value; }
    catch (e: unknown) { if (id === sequence.current) setError(axios.isAxiosError(e) && e.response ? String((e.response.data as { message?: string }).message ?? networkError) : networkError); return null; }
    finally { if (id === sequence.current) setLoading(false); }
  }, [accept]);
  useEffect(() => { void refresh(); return () => { sequence.current += 1; }; }, [refresh]);
  const mutate = async (action: () => Promise<Cart>, refreshAfterRejection?: () => Promise<boolean>): Promise<boolean> => {
    if (locked.current || uncertain) return false;
    locked.current = true; setBusy(true); setError(''); ++sequence.current;
    try { const value = await action(); accept(value); return true; }
    catch (e: unknown) {
      if (!axios.isAxiosError(e) || !e.response) { setUncertain(true); setError(uncertainError); }
      else {
        const data = e.response.data as { code?: string; message?: string } | null;
        const conflict = e.response.status === 409;
        const message = data?.code === 'CART_CHANGED' || (conflict && !data?.message)
          ? 'Your cart changed. Review it before trying again.'
          : data?.message ?? 'Unable to complete your request. Please try again later.';
        if (refreshAfterRejection) await Promise.all([refresh(), refreshAfterRejection()]);
        else if (conflict) await refresh();
        setError(message);
      }
      return false;
    } finally { locked.current = false; setBusy(false); }
  };
  const add = async (id: string, quantity: number, refreshAfterRejection?: () => Promise<boolean>) => {
    const current = await refresh(); if (!current) return false;
    return mutate(() => addCartItem(id, quantity, current.revision), refreshAfterRejection);
  };
  const save = (lines: CartLine[], revision: number) => mutate(() => replaceCart(lines, revision));
  return <Context.Provider value={{ cart, loading, busy, error, uncertain, priceChanged, refresh, add, save }}>{children}</Context.Provider>;
}
export function useCart(): CartContextValue { const context = useContext(Context); if (!context) throw new Error('CartProvider missing'); return context; }
