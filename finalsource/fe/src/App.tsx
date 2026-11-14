import { AppRouter } from './router/AppRouter';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

export function App() {
  return <CartProvider><WishlistProvider><AppRouter /></WishlistProvider></CartProvider>;
}
