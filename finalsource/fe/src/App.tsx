import { AppRouter } from './router/AppRouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { TrackingProvider } from './context/TrackingContext';
import { WishlistProvider } from './context/WishlistContext';
import { ComparisonProvider } from './context/ComparisonContext';

export function App() {
  return <AuthProvider><CartProvider><WishlistProvider><ComparisonProvider><TrackingProvider><AppRouter /></TrackingProvider></ComparisonProvider></WishlistProvider></CartProvider></AuthProvider>;
}
