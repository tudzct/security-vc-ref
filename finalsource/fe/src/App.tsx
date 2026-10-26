import { AppRouter } from './router/AppRouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { TrackingProvider } from './context/TrackingContext';

export function App() {
  return <AuthProvider><CartProvider><TrackingProvider><AppRouter /></TrackingProvider></CartProvider></AuthProvider>;
}
