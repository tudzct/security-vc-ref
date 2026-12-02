import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignUpPage } from '../pages/auth/SignUpPage';
import { EmailVerificationPage } from '../pages/auth/EmailVerificationPage';
import { SignInPage } from '../pages/auth/SignInPage';
import { AccountDashboardPage } from '../pages/auth/AccountDashboardPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
const router=createBrowserRouter([{path:'/',element:<AppShell/>,children:[
  {index:true,element:<Navigate to="/sign-up" replace/>},
  {path:'sign-up',element:<SignUpPage/>},
  {path:'verify-email',element:<EmailVerificationPage/>},
  {path:'sign-in',element:<SignInPage/>},
  {path:'account/dashboard',element:<AccountDashboardPage/>},
  {path:'forgot-password',element:<ForgotPasswordPage/>},
  {path:'*',element:<NotFoundPage/>},
]}]);
export function AppRouter(){return <RouterProvider router={router}/>;}
