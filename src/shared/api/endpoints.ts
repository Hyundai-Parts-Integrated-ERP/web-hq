//웹 전용 인증 경로
const AUTH_BASE = '/api/v1/user/auth/web'
const USER_BASE = '/api/v1/user/users'
const ADMIN_USER_BASE = '/api/v1/user/admin/users'
const ITEM_BASE = '/api/v1/item/items'
const INVENTORY_BASE = '/api/v1/inventory'
const WAREHOUSE_BASE = `${INVENTORY_BASE}/warehouses`
const PROCUREMENT_BASE = '/api/v1/procurement'
const VENDOR_BASE = `${PROCUREMENT_BASE}/vendors`
const PURCHASE_ORDER_BASE = `${PROCUREMENT_BASE}/purchase-orders`
const SALES_ORDER_BASE = '/api/v1/sales/sales-orders' // 지점 발주 요청 (SO)
const DASHBOARD_BASE = '/api/v1/sales/dashboard' // 대시보드 (Sales가 재고, 구매를 모아서 줌)
const NOTIFICATION_BASE = '/api/v1/notification/notifications' // 내 알림 (인앱)

// API 경로 모음 = 경로가 수정 될 경우 해당 파일만 수정하는 방향
export const ENDPOINTS = {
  auth: {
    login: `${AUTH_BASE}/login`,
    refresh: `${AUTH_BASE}/refresh`,
    logout: `${AUTH_BASE}/logout`,
    //첫 로그인 비밀번호 변경: 토큰 없이 사번으로 본인 확인
    initialPassword: '/api/v1/user/auth/initial-password',
  },
  adminUser: {
    list: ADMIN_USER_BASE,
    create: ADMIN_USER_BASE,
    detail: (employeeNumber: string) => `${ADMIN_USER_BASE}/${employeeNumber}`,
    update: (employeeNumber: string) => `${ADMIN_USER_BASE}/${employeeNumber}`, // 상세와 같은 주소, PATCH
    status: (employeeNumber: string) => `${ADMIN_USER_BASE}/${employeeNumber}/status`,
    resetPassword: (employeeNumber: string) =>
      `${ADMIN_USER_BASE}/${employeeNumber}/reset-password`,
  },
  user: {
    me: `${USER_BASE}/me`,
    changePassword: `${USER_BASE}/me/password`,
    // 최근 활동: 백엔드에 아직 없는 API (제안 경로). 지금은 MSW 목업에서만 응답
    myActivities: `${USER_BASE}/me/activities`,
  },
  item: {
    list: ITEM_BASE,
    create: ITEM_BASE,
    detail: (sku: string) => `${ITEM_BASE}/${sku}`,
    update: (sku: string) => `${ITEM_BASE}/${sku}`,
    active: (sku: string) => `${ITEM_BASE}/${sku}/active`,
  },
  inventory: {
    stocks: `${INVENTORY_BASE}/stocks`,
    summary: `${INVENTORY_BASE}/stocks/summary`, // 화면 위 요약 수치 (최근 7일 조정 건수만 씀)
    item: (sku: string) => `${INVENTORY_BASE}/stocks/items/${sku}`, // 부품별 창고 재고 + 최근 이동 5건
    movements: `${INVENTORY_BASE}/stock-movements`, // 재고 변동 이력
    movementsExport: `${INVENTORY_BASE}/stock-movements/export`, // 변동 이력 CSV (최대 10,000행)
    stock: (sku: string, warehouseCode: string) =>
      `${INVENTORY_BASE}/stocks/${sku}/${warehouseCode}`, // 재고 한 건
    threshold: (sku: string, warehouseCode: string) =>
      `${INVENTORY_BASE}/stocks/${sku}/${warehouseCode}/thresholds`, // 창고별 안전재고, PATCH
    adjustments: `${INVENTORY_BASE}/stock-adjustments`,
    warehouses: `${INVENTORY_BASE}/warehouses`,
  },
  warehouse: {
    list: WAREHOUSE_BASE,
    create: WAREHOUSE_BASE, //POST
    detail: (code: string) => `${WAREHOUSE_BASE}/${code}`,
    update: (code: string) => `${WAREHOUSE_BASE}/${code}`, // 상세와 같은 주소
    active: (code: string) => `${WAREHOUSE_BASE}/${code}/active`, // 비활성 / 해제, PATCH
  },
  vendor: {
    list: VENDOR_BASE,
    create: VENDOR_BASE, // POST
    detail: (code: string) => `${VENDOR_BASE}/${code}`,
    update: (code: string) => `${VENDOR_BASE}/${code}`, // 상세와 같은 주소, PUT
    active: (code: string) => `${VENDOR_BASE}/${code}/active`, // 비활성 / 해제, PATCH
  },
  purchaseOrder: {
    list: PURCHASE_ORDER_BASE,
    create: PURCHASE_ORDER_BASE,
    detail: (poNumber: string) => `${PURCHASE_ORDER_BASE}/${poNumber}`,
    update: (poNumber: string) => `${PURCHASE_ORDER_BASE}/${poNumber}`, // 상세와 같은 주소, PUT
    confirm: (poNumber: string) => `${PURCHASE_ORDER_BASE}/${poNumber}/confirm`,
    receive: (poNumber: string) => `${PURCHASE_ORDER_BASE}/${poNumber}/receive`,
    cancel: (poNumber: string) => `${PURCHASE_ORDER_BASE}/${poNumber}/cancel`,
  },
  salesOrder: {
    list: SALES_ORDER_BASE, // GET 목록, POST 지점 발주 요청 작성(Idempotency-key 필수)
    summary: `${SALES_ORDER_BASE}/summary`, // 상태별 건수(기간 제한 없음, 지점은 자기 지점만)
    detail: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}`,
    availability: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}/availability`, // 승인 전 출고 창고 재고
    approve: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}/approve`, // 본문 없음
    reject: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}/reject`,
    cancel: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}/cancel`,
    receive: (soNumber: string) => `${SALES_ORDER_BASE}/${soNumber}/receive`, // 지점 도착 입고 확인
  },
  dashboard: {
    summary: `${DASHBOARD_BASE}/summary`, // 본사 KPI 카드
    charts: `${DASHBOARD_BASE}/charts`, // 일별 입출고, 발주·구매 상태별 건수 (days 1~30)
    todos: `${DASHBOARD_BASE}/todos`, // 할 일 3탭 (승인 대기, 입고 대기, 지연)
    branch: `${DASHBOARD_BASE}/branch`, // 지점 계정 운영 요약
  },
  notification: {
    list: NOTIFICATION_BASE, // 최신순, page, size(1~100)
    unreadCount: `${NOTIFICATION_BASE}/unread-count`,
    read: (id: number | string) => `${NOTIFICATION_BASE}/${id}/read`, // PATCH, 한 건 읽음 (mock은 :id)
    readAll: `${NOTIFICATION_BASE}/read-all`, // PATCH, 모두 읽음
  },
} as const
