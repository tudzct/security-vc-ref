import { useContext } from 'react';
import { CartContext, type CartContextValue } from './cart-context-value';

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('CartProvider missing');
  return context;
}
