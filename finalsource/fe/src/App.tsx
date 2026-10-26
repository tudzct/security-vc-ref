import { AppRouter } from './router/AppRouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { TrackingProvider } from './context/TrackingContext';
import { WishlistProvider } from './context/WishlistContext';

export function App() {
  return <AuthProvider><CartProvider><WishlistProvider><TrackingProvider><AppRouter /></TrackingProvider></WishlistProvider></CartProvider></AuthProvider>;
}
