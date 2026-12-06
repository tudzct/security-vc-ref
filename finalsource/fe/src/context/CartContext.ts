import { createContext } from 'react';
import type { CartState } from '../api/cart';

export type CartLoadStatus = 'loading' | 'ready' | 'error';

export interface CartContextValue {
  cart: CartState | null;
  status: CartLoadStatus;
  errorMessage: string | null;
  mutationBlocked: boolean;
  refreshCart: (signal?: AbortSignal) => Promise<CartState>;
  setCart: (cart: CartState) => void;
  setMutationBlocked: (blocked: boolean) => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
