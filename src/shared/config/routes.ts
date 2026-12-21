// 화면 경로 모음 => 경로가 바뀌면 이 파일만 수정
export const ROUTES = {
  home: '/',
  login: '/login',
  changePassword: '/change-password',
  myPage: '/my-page',
  inventory: '/inventory',
  inventoryHistory: '/inventory/history',
  warehouses: '/warehouses',
  parts: '/parts',
  branchOrders: '/branch-orders',
  branchOrderDetail: '/branch-orders/:soNumber', // generatePath로 SO 번호를 채움
  myOrders: '/my-orders', // 지점 계정의 내 지점 발주
  myOrderNew: '/my-orders/new',
  myOrderDetail: '/my-orders/:soNumber', // generatePath로 SO번호를 채움
  purchaseOrders: '/purchase-orders',
  purchaseOrderNew: '/purchase-orders/new',
  purchaseOrderDetail: '/purchase-orders/:poNumber', // generatePath로 PO 번호를 채움
  purchaseOrderEdit: '/purchase-orders/:poNumber/edit',
  suppliers: '/suppliers',
  users: '/users',
} as const
