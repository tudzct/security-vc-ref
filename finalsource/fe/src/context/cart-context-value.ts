import { createContext } from 'react';
import type { Cart, CartLine } from '../api/cart';

export type CartContextValue = { cart: Cart | null; loading: boolean; busy: boolean; error: string; uncertain: boolean; priceChanged: boolean; refresh: () => Promise<Cart | null>; add: (id: string, quantity: number, refreshAfterRejection?: () => Promise<boolean>) => Promise<boolean>; save: (lines: CartLine[], revision: number) => Promise<boolean> };
export const CartContext = createContext<CartContextValue | null>(null);
