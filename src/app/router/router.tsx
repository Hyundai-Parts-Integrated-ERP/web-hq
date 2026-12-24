import type { ComponentType } from 'react'
import ErrorFallback from '../ErrorFallback'
import { createSentryBrowserRouter } from '../sentry'
import { LoginPage } from '@/pages/login'
import { PreparingPage } from '@/pages/preparing'
import { ROUTES } from '@/shared/config'
import { AppLayout } from '@/widgets/app-layout'
import GuestGuard from './guards/GuestGuard'
import AuthGuard from './guards/AuthGuard'
import RoleGuard from './guards/RoleGuard'

// 로그인 뒤 화면은 처음 들어갈 때 받음 => 로그인 화면이 전체 화면 코드를 기다리지 않음
// 같은 폴더(@/pages/...)의 화면은 한 파일로 묶여 한 번에 받음
const page = (load: () => Promise<ComponentType>) => async () => ({ Component: await load() })

// 사이드바 메뉴에 있지만 아직 만들지 않은 화면 (지금은 없음)
const PREPARING_PATHS: string[] = []

export const router = createSentryBrowserRouter([
  {
    element: <GuestGuard />,
    errorElement: <ErrorFallback />, // 화면 오류는 하얀 화면 대신 안내 (Sentry로 보냄)
    children: [{ path: ROUTES.login, element: <LoginPage /> }],
  },
  {
    element: <AuthGuard />,
    errorElement: <ErrorFallback />,
    children: [
      // 비밀 번호 변경 전에는 메뉴를 쓸 수 없어야 해서 AppLayout 밖에 둠
      {
        path: ROUTES.changePassword,
        lazy: page(() => import('@/pages/change-password').then((m) => m.ChangePasswordPage)),
      },
      {
        element: <AppLayout />,
        children: [
          {
            path: ROUTES.home,
            lazy: page(() => import('@/pages/dashboard').then((m) => m.DashboardPage)),
          },
          {
            path: ROUTES.myPage,
            lazy: page(() => import('@/pages/my-page').then((m) => m.MyPage)),
          },
          // 전원 조회 가능, 등록·수정·비활성은 화면 안에서 역할별로 막음
          {
            path: ROUTES.parts,
            lazy: page(() => import('@/pages/parts').then((m) => m.PartsPage)),
          },
          // 전원 조회 가능, 등록·수정·비활성은 ADMIN·HQ_MANAGER만 (화면 안에서 막음)
          {
            path: ROUTES.warehouses,
            lazy: page(() => import('@/pages/warehouses').then((m) => m.WarehousesPage)),
          },
          // 전원 조회 가능 (지점은 자기 창고만), 조정·안전재고는 화면 안에서 역할별로 막음
          {
            path: ROUTES.inventory,
            lazy: page(() => import('@/pages/inventory').then((m) => m.InventoryPage)),
          },
          // 전원 조회 가능 (지점은 자기 지점 이력만)
          {
            path: ROUTES.inventoryHistory,
            lazy: page(() => import('@/pages/inventory').then((m) => m.InventoryHistoryPage)),
          },
          // 구매 주문: 본사 3역할 모두 조회, 작성, 수정, 확정 (기획 PO-01: 지점 차단)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']} />,
            children: [
              {
                path: ROUTES.purchaseOrders,
                lazy: page(() =>
                  import('@/pages/purchase-orders').then((m) => m.PurchaseOrdersPage),
                ),
              },
              {
                path: ROUTES.purchaseOrderNew,
                lazy: page(() =>
                  import('@/pages/purchase-orders').then((m) => m.NewPurchaseOrderPage),
                ),
              },
              {
                path: ROUTES.purchaseOrderDetail,
                lazy: page(() =>
                  import('@/pages/purchase-orders').then((m) => m.PurchaseOrderDetailPage),
                ),
              },
              {
                path: ROUTES.purchaseOrderEdit,
                lazy: page(() =>
                  import('@/pages/purchase-orders').then((m) => m.EditPurchaseOrderPage),
                ),
              },
            ],
          },
          // 지점 발주: 본사 3역할 모두 조회, 승인·거절·취소는 화면 안에서 ADMIN, HQ_MANAGER만 (기획 SO-01: 지점 차단)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']} />,
            children: [
              {
                path: ROUTES.branchOrders,
                lazy: page(() => import('@/pages/sales-orders').then((m) => m.SalesOrdersPage)),
              },
              {
                path: ROUTES.branchOrderDetail,
                lazy: page(() =>
                  import('@/pages/sales-orders').then((m) => m.SalesOrderDetailPage),
                ),
              },
            ],
          },
          // 발주 내역 (기획 SO-04): 지점 2역할만, 본사는 지점 발주 관리(SO-01)를 씀
          {
            element: <RoleGuard allowedRoles={['BRANCH_MANAGER', 'BRANCH_STAFF']} />,
            children: [
              {
                path: ROUTES.myOrders,
                lazy: page(() => import('@/pages/my-orders').then((m) => m.MyOrdersPage)),
              },
              {
                path: ROUTES.myOrderNew,
                lazy: page(() => import('@/pages/my-orders').then((m) => m.NewMyOrderPage)),
              },
              {
                path: ROUTES.myOrderDetail,
                lazy: page(() => import('@/pages/my-orders').then((m) => m.MyOrderDetailPage)),
              },
            ],
          },
          // 관리자 전용
          {
            element: <RoleGuard allowedRoles={['ADMIN']} />,
            children: [
              {
                path: ROUTES.users,
                lazy: page(() => import('@/pages/users').then((m) => m.UsersPage)),
              },
            ],
          },
          // 기획 권한 매트릭스: 공급사 관리는 ADMIN, HQ_MANAGER만 (메뉴도 같은 역할만 보임)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER']} />,
            children: [
              {
                path: ROUTES.suppliers,
                lazy: page(() => import('@/pages/vendors').then((m) => m.VendorsPage)),
              },
            ],
          },
          ...PREPARING_PATHS.map((path) => ({ path, element: <PreparingPage /> })),
        ],
      },
    ],
  },
])
