import { AppRouter } from './router/AppRouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

export function App() {
  return <AuthProvider><CartProvider><AppRouter /></CartProvider></AuthProvider>;
}
