import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignUpPage, VerificationPage } from '../pages/RegistrationPages';
import { AccountPage, SignInPage } from '../pages/SignInPage';
import { ForgotPasswordPage, ResetPasswordPage } from '../pages/RecoveryPages';
import { ShopPage } from '../pages/ShopPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import { WishlistPage } from '../pages/WishlistPage';
import { ComparisonProvider } from '../context/ComparisonContext';
import { ComparePage } from '../pages/ComparePage';
import { BrowsingHistoryPage } from '../pages/BrowsingHistoryPage';
import { SettingsPage } from '../pages/SettingsPage';
import { CheckoutPage, CheckoutSuccessPage } from '../pages/CheckoutPages';
import { TrackOrderPage, TrackOrderDetailsPage, TrackingProvider } from '../pages/TrackOrderPages';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'compare', element: <ComparePage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'checkout/success/:quoteId', element: <CheckoutSuccessPage /> },
      { path: 'track-order', element: <TrackOrderPage /> },
      { path: 'track-order/details', element: <TrackOrderDetailsPage /> },
      { path: 'products/:slug', element: <ProductDetailPage /> },
      { path: 'sign-up', element: <SignUpPage /> },
      { path: 'verify-email', element: <VerificationPage /> },
      { path: 'sign-in', element: <SignInPage /> },
      { path: 'account/dashboard', element: <AccountPage /> },
      { path: 'account/settings', element: <SettingsPage /> },
      { path: 'account/browsing-history', element: <BrowsingHistoryPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <CartProvider><WishlistProvider><ComparisonProvider><TrackingProvider><RouterProvider router={router} /></TrackingProvider></ComparisonProvider></WishlistProvider></CartProvider>;
}
