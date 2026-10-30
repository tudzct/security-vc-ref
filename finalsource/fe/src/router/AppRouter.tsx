import { BroadcastPage } from '../pages/BroadcastPage';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PreviewPage } from '../pages/PreviewPage';

const router = createBrowserRouter([
  { path: '/broadcast', element: <BroadcastPage /> },
  { path: '/preview', element: <PreviewPage /> },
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
