import { createContext } from 'react';
import type { Wishlist } from '../api/wishlist';

export type WishlistContextValue = { wishlist: Wishlist | null; loading: boolean; busy: boolean; error: string; stale: boolean; refresh: () => Promise<boolean>; change: (id: string, saved: boolean) => Promise<boolean> };
export const WishlistContext = createContext<WishlistContextValue | null>(null);
