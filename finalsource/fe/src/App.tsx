import { AppRouter } from './router/AppRouter';
import { AuthProvider } from './context/AuthProvider';

export function App() {
  return <AuthProvider><AppRouter /></AuthProvider>;
}
