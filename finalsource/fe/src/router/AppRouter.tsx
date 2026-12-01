import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SignUpPage } from '../pages/auth/SignUpPage';
import { EmailVerificationPage } from '../pages/auth/EmailVerificationPage';
import { SignInDestinationPage } from '../pages/auth/SignInDestinationPage';
const router=createBrowserRouter([{path:'/',element:<AppShell/>,children:[
  {index:true,element:<Navigate to="/sign-up" replace/>},
  {path:'sign-up',element:<SignUpPage/>},
  {path:'verify-email',element:<EmailVerificationPage/>},
  {path:'sign-in',element:<SignInDestinationPage/>},
  {path:'*',element:<NotFoundPage/>},
]}]);
export function AppRouter(){return <RouterProvider router={router}/>;}
