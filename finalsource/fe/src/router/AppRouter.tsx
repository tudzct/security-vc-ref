import { GoalsPage } from '../pages/GoalsPage';
import { SpendingPage } from '../pages/SpendingPage';
import { AddAccountForm } from '../components/accounts/AddAccountForm';
import { AccountListPage } from '../pages/AccountListPage';
import { AccountDetailsPage } from '../pages/AccountDetailsPage';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { TransactionsPage } from '../pages/TransactionsPage';

const router = createBrowserRouter([
  { path: '/register', element: <RegisterPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/accounts/new', element: <AddAccountForm /> },
  { path: '/accounts', element: <AccountListPage /> },
  { path: '/accounts/:id', element: <AccountDetailsPage /> },
  { path: '/transactions', element: <TransactionsPage /> },
  { path: '/spending', element: <SpendingPage /> },
  { path: '/bills', element: <BillsPage /> },
  { path: '/goals', element: <GoalsPage /> },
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
import { BillsPage } from '../pages/BillsPage';
