import { useContext } from 'react';
import { WishlistContext, type WishlistContextValue } from './wishlist-context-value';

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('WishlistProvider missing');
  return context;
}
