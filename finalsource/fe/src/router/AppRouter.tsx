import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignUpPage, VerificationPage } from '../pages/RegistrationPages';
import { AccountPage, SignInPage } from '../pages/SignInPage';
import { ForgotPasswordPage, ResetPasswordPage } from '../pages/RecoveryPages';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'sign-up', element: <SignUpPage /> },
      { path: 'verify-email', element: <VerificationPage /> },
      { path: 'sign-in', element: <SignInPage /> },
      { path: 'account/dashboard', element: <AccountPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
