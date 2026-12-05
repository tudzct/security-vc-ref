import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignUpPage } from '../pages/auth/SignUpPage';
import { EmailVerificationPage } from '../pages/auth/EmailVerificationPage';
import { SignInPage } from '../pages/auth/SignInPage';
import { AccountDashboardPage } from '../pages/auth/AccountDashboardPage';
import { AccountProfilePage } from '../pages/account/AccountProfilePage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { ShopPage } from '../pages/shop/ShopPage';
import { ProductDetailPage } from '../pages/product/ProductDetailPage';
import { CartPage } from '../pages/cart/CartPage';
import { CheckoutPage } from '../pages/checkout/CheckoutPage';
import { CheckoutSuccessPage } from '../pages/checkout/CheckoutSuccessPage';
import { TrackOrderFlow } from '../pages/tracking/TrackOrderFlow';
import { TrackOrderPage } from '../pages/tracking/TrackOrderPage';
import { TrackOrderDetailsPage } from '../pages/tracking/TrackOrderDetailsPage';
import { WishlistPage } from '../pages/wishlist/WishlistPage';
import { ComparePage } from '../pages/comparison/ComparePage';
import { BrowsingHistoryPage } from '../pages/account/BrowsingHistoryPage';
import { OrderHistoryPage } from '../pages/account/OrderHistoryPage';
import { OrderDetailsPage } from '../pages/orders/OrderDetailsPage';
import { HelpCenterPage, FaqPage } from '../pages/help/HelpPages';
import { BlogDetailPage, BlogListPage } from '../pages/blog/BlogPages';
const router=createBrowserRouter([{path:'/',element:<AppShell/>,children:[
  {index:true,element:<Navigate to="/sign-up" replace/>},
  {path:'sign-up',element:<SignUpPage/>},
  {path:'verify-email',element:<EmailVerificationPage/>},
  {path:'sign-in',element:<SignInPage/>},
  {path:'account/dashboard',element:<AccountDashboardPage/>},
  {path:'account/settings',element:<AccountProfilePage/>},
  {path:'account/browsing-history',element:<BrowsingHistoryPage/>},
  {path:'account/orders',element:<OrderHistoryPage/>},
  {path:'account/orders/:orderId',element:<OrderDetailsPage/>},
  {path:'orders/:orderId',element:<OrderDetailsPage/>},
  {path:'forgot-password',element:<ForgotPasswordPage/>},
  {path:'reset-password',element:<ResetPasswordPage/>},
  {path:'shop',element:<ShopPage/>},
  {path:'products/:slug',element:<ProductDetailPage/>},
  {path:'cart',element:<CartPage/>},
  {path:'wishlist',element:<WishlistPage/>},
  {path:'compare',element:<ComparePage/>},
  {path:'checkout',element:<CheckoutPage/>},
  {path:'checkout/success/:quoteId',element:<CheckoutSuccessPage/>},
  {path:'track-order',element:<TrackOrderFlow/>,children:[
    {index:true,element:<TrackOrderPage/>},
    {path:'details',element:<TrackOrderDetailsPage/>},
  ]},
  {path:'help',element:<HelpCenterPage/>},
  {path:'faqs',element:<FaqPage/>},
  {path:'blog',element:<BlogListPage/>},
  {path:'blog/:slug',element:<BlogDetailPage/>},
  {path:'*',element:<NotFoundPage/>},
]}]);
export function AppRouter(){return <RouterProvider router={router}/>;}
