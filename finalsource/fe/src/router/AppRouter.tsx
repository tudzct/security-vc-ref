import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignInPage } from '../pages/SignInPage';
import { SignUpPage } from '../pages/SignUpPage';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';
import { AccountDashboardPage } from '../pages/AccountDashboardPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { ShopPage } from '../pages/ShopPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { CheckoutSuccessPage } from '../pages/CheckoutSuccessPage';
import { TrackOrderPage } from '../pages/TrackOrderPage';
import { TrackOrderDetailsPage } from '../pages/TrackOrderDetailsPage';
import { WishlistPage } from '../pages/WishlistPage';
import { ComparePage } from '../pages/ComparePage';
import { AccountSettingsPage } from '../pages/AccountSettingsPage';
import { BrowsingHistoryPage } from '../pages/BrowsingHistoryPage';
import { OrderHistoryPage } from '../pages/OrderHistoryPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { HelpCenterPage } from '../pages/HelpCenterPage';
import { FaqPage } from '../pages/FaqPage';
import { BlogListPage } from '../pages/BlogListPage';
import { BlogDetailPage } from '../pages/BlogDetailPage';

const router = createBrowserRouter([
  { path: '/sign-up', element: <SignUpPage /> },
  { path: '/verify-email', element: <VerifyEmailPage /> },
  { path: '/sign-in', element: <SignInPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/shop', element: <ShopPage /> },
  { path: '/products/:slug', element: <ProductDetailPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/checkout/success/:quoteId', element: <CheckoutSuccessPage /> },
  { path: '/track-order', element: <TrackOrderPage /> },
  { path: '/track-order/details', element: <TrackOrderDetailsPage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  { path: '/compare', element: <ComparePage /> },
  { path: '/account/dashboard', element: <AccountDashboardPage /> },
  { path: '/account/settings', element: <AccountSettingsPage /> },
  { path: '/account/browsing-history', element: <BrowsingHistoryPage /> },
  { path: '/account/orders', element: <OrderHistoryPage /> },
  { path: '/account/orders/:orderId', element: <OrderDetailPage access="account" /> },
  { path: '/orders/:orderId', element: <OrderDetailPage access="browser" /> },
  { path: '/help', element: <HelpCenterPage /> },
  { path: '/faqs', element: <FaqPage /> },
  { path: '/blog', element: <BlogListPage /> },
  { path: '/blog/:slug', element: <BlogDetailPage /> },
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
