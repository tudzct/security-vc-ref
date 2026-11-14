import { AppRouter } from './router/AppRouter';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ComparisonProvider } from './context/ComparisonContext';

export function App() {
  return <CartProvider><WishlistProvider><ComparisonProvider><AppRouter /></ComparisonProvider></WishlistProvider></CartProvider>;
}
