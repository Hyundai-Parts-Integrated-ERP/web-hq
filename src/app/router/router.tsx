import { createBrowserRouter } from 'react-router'
import { ChangePasswordPage } from '@/pages/change-password'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { ROUTES } from '@/shared/config'
import { AppLayout } from '@/widgets/app-layout'
import GuestGuard from './guards/GuestGuard'
import AuthGuard from './guards/AuthGuard'

export const router = createBrowserRouter([
  {
    element: <GuestGuard />,
    children: [{ path: ROUTES.login, element: <LoginPage /> }],
  },
  {
    element: <AuthGuard />,
    children: [
      // 비밀 번호 변경 전에는 메뉴를 쓸 수 없어야 해서 AppLayout 밖에 둠
      { path: ROUTES.changePassword, element: <ChangePasswordPage /> },
      {
        element: <AppLayout />,
        children: [{ path: ROUTES.home, element: <DashboardPage /> }],
      },
    ],
  },
])
