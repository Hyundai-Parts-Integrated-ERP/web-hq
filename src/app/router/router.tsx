import { createBrowserRouter } from 'react-router'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { AppLayout } from '@/widgets/app-layout'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <AppLayout />,
    children: [{ path: '/', element: <DashboardPage /> }],
  },
])
