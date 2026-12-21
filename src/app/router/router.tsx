import ErrorFallback from '../ErrorFallback'
import { createSentryBrowserRouter } from '../sentry'
import { ChangePasswordPage } from '@/pages/change-password'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { MyOrderDetailPage, MyOrdersPage, NewMyOrderPage } from '@/pages/my-orders'
import { MyPage } from '@/pages/my-page'
import { PreparingPage } from '@/pages/preparing'
import { ROUTES } from '@/shared/config'
import { AppLayout } from '@/widgets/app-layout'
import GuestGuard from './guards/GuestGuard'
import AuthGuard from './guards/AuthGuard'
import { InventoryHistoryPage, InventoryPage } from '@/pages/inventory'
import { PartsPage } from '@/pages/parts'
import {
  EditPurchaseOrderPage,
  NewPurchaseOrderPage,
  PurchaseOrderDetailPage,
  PurchaseOrdersPage,
} from '@/pages/purchase-orders'
import { SalesOrderDetailPage, SalesOrdersPage } from '@/pages/sales-orders'
import { UsersPage } from '@/pages/users'
import { VendorsPage } from '@/pages/vendors'
import { WarehousesPage } from '@/pages/warehouses'
import RoleGuard from './guards/RoleGuard'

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
      { path: ROUTES.changePassword, element: <ChangePasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.home, element: <DashboardPage /> },
          { path: ROUTES.myPage, element: <MyPage /> },
          // 전원 조회 가능, 등록·수정·비활성은 화면 안에서 역할별로 막음
          { path: ROUTES.parts, element: <PartsPage /> },
          // 전원 조회 가능, 등록·수정·비활성은 ADMIN·HQ_MANAGER만 (화면 안에서 막음)
          { path: ROUTES.warehouses, element: <WarehousesPage /> },
          // 전원 조회 가능 (지점은 자기 창고만), 조정·안전재고는 화면 안에서 역할별로 막음
          { path: ROUTES.inventory, element: <InventoryPage /> },
          // 전원 조회 가능 (지점은 자기 지점 이력만)
          { path: ROUTES.inventoryHistory, element: <InventoryHistoryPage /> },
          // 구매 주문: 본사 3역할 모두 조회, 작성, 수정, 확정 (기획 PO-01: 지점 차단)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']} />,
            children: [
              { path: ROUTES.purchaseOrders, element: <PurchaseOrdersPage /> },
              { path: ROUTES.purchaseOrderNew, element: <NewPurchaseOrderPage /> },
              { path: ROUTES.purchaseOrderDetail, element: <PurchaseOrderDetailPage /> },
              { path: ROUTES.purchaseOrderEdit, element: <EditPurchaseOrderPage /> },
            ],
          },
          // 지점 발주: 본사 3역할 모두 조회, 승인·거절·취소는 화면 안에서 ADMIN, HQ_MANAGER만 (기획 SO-01: 지점 차단)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']} />,
            children: [
              { path: ROUTES.branchOrders, element: <SalesOrdersPage /> },
              { path: ROUTES.branchOrderDetail, element: <SalesOrderDetailPage /> },
            ],
          },
          // 내 지점 발주 (기획 SO-04): 지점 2역할만, 본사는 지점 발주 관리(SO-01)를 씀
          {
            element: <RoleGuard allowedRoles={['BRANCH_MANAGER', 'BRANCH_STAFF']} />,
            children: [
              { path: ROUTES.myOrders, element: <MyOrdersPage /> },
              { path: ROUTES.myOrderNew, element: <NewMyOrderPage /> },
              { path: ROUTES.myOrderDetail, element: <MyOrderDetailPage /> },
            ],
          },
          // 관리자 전용
          {
            element: <RoleGuard allowedRoles={['ADMIN']} />,
            children: [{ path: ROUTES.users, element: <UsersPage /> }],
          },
          // 기획 권한 매트릭스: 공급사 관리는 ADMIN, HQ_MANAGER만 (메뉴도 같은 역할만 보임)
          {
            element: <RoleGuard allowedRoles={['ADMIN', 'HQ_MANAGER']} />,
            children: [{ path: ROUTES.suppliers, element: <VendorsPage /> }],
          },
          ...PREPARING_PATHS.map((path) => ({ path, element: <PreparingPage /> })),
        ],
      },
    ],
  },
])
