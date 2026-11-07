import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from './layout/PublicLayout';
import { AdminLayout } from './layout/AdminLayout';
import { AdminAuthGuard } from './guards/AdminAuthGuard';
import { GuestFormPage } from '../pages/public/GuestFormPage';
import { SuccessPage } from '../pages/public/SuccessPage';
import { LoginPage } from '../pages/admin/LoginPage';
import { DashboardPage } from '../pages/admin/DashboardPage';

export const router = createBrowserRouter([
  // Public routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <GuestFormPage />,
      },
      {
        path: 'daftar-tamu',
        element: <GuestFormPage />,
      },
      {
        path: 'success',
        element: <SuccessPage />,
      },
    ],
  },

  // Admin Login route (unprotected)
  {
    path: '/admin/login',
    element: <LoginPage />,
  },

  // Protected Admin Dashboard routes
  {
    path: '/admin',
    element: <AdminAuthGuard />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
        ],
      },
    ],
  },

  // Fallback
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
