import { createBrowserRouter } from 'react-router'
import { ChangePasswordPage } from '@/pages/change-password'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { MyPage } from '@/pages/my-page'
import { PreparingPage } from '@/pages/preparing'
import { ROUTES } from '@/shared/config'
import { AppLayout } from '@/widgets/app-layout'
import GuestGuard from './guards/GuestGuard'
import AuthGuard from './guards/AuthGuard'
import { UsersPage } from '@/pages/users'
import RoleGuard from './guards/RoleGuard'

// 사이드바 메뉴에 있지만 아직 만들지 않은 화면
const PREPARING_PATHS = [
  ROUTES.inventory,
  ROUTES.inventoryHistory,
  ROUTES.warehouses,
  ROUTES.parts,
  ROUTES.branchOrders,
  ROUTES.purchaseOrders,
  ROUTES.suppliers,
]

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
        children: [
          { path: ROUTES.home, element: <DashboardPage /> },
          { path: ROUTES.myPage, element: <MyPage /> },
          // 관리자 전용
          {
            element: <RoleGuard allowedRoles={['ADMIN']} />,
            children: [{ path: ROUTES.users, element: <UsersPage /> }],
          },
          ...PREPARING_PATHS.map((path) => ({ path, element: <PreparingPage /> })),
        ],
      },
    ],
  },
])
