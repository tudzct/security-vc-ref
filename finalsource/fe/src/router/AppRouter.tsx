import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { LoginPage } from '../pages/LoginPage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { TransactionsPage } from '../pages/TransactionsPage';
import { AddTransactionPage } from '../pages/AddTransactionPage';
import { useAuth } from '../context/auth-context';

function ProtectedTransactionsPage() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <TransactionsPage /> : <Navigate to="/login" replace />;
}

function ProtectedAddTransactionPage() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AddTransactionPage /> : <Navigate to="/login" replace />;
}

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegistrationPage /> },
  { path: '/transactions', element: <ProtectedTransactionsPage /> },
  { path: '/transactions/new', element: <ProtectedAddTransactionPage /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
