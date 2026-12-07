import { createContext } from 'react';
import type { WishlistMutationResult, WishlistState } from '../api/wishlist';

export type WishlistLoadStatus = 'loading' | 'ready' | 'error';

export interface WishlistContextValue {
  wishlist: WishlistState | null;
  status: WishlistLoadStatus;
  errorMessage: string | null;
  mutatingVariantId: string | null;
  refreshWishlist: (signal?: AbortSignal) => Promise<WishlistState>;
  ensureMembership: (variantId: string, saved: boolean) => Promise<WishlistMutationResult>;
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);
