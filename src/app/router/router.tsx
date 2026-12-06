import { createBrowserRouter } from 'react-router'
import { ChangePasswordPage } from '@/pages/change-password'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { AppLayout } from '@/widgets/app-layout'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  // 비밀번호 변경 전에는 메뉴를 쓸 수 없어야 해서 AppLayout(사이드바) 밖에 둠
  { path: '/change-password', element: <ChangePasswordPage /> },
  {
    element: <AppLayout />,
    children: [{ path: '/', element: <DashboardPage /> }],
  },
])
