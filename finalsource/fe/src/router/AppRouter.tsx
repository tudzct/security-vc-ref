import { LeaveBoundary } from '../components/departure/LeaveBoundary';
import { ConferencePage } from '../pages/ConferencePage';
import { BroadcastPage } from '../pages/BroadcastPage';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PreviewPage } from '../pages/PreviewPage';
import { WatchPage } from '../pages/WatchPage';

const router = createBrowserRouter([
  { path: '/session', element: <LeaveBoundary><ConferencePage /></LeaveBoundary> },
  { path: '/watch', element: <LeaveBoundary><WatchPage /></LeaveBoundary> },
  { path: '/broadcast', element: <LeaveBoundary><BroadcastPage /></LeaveBoundary> },
  { path: '/preview', element: <LeaveBoundary joinedPreview><PreviewPage /></LeaveBoundary> },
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
