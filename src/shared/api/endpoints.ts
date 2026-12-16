//웹 전용 인증 경로
const AUTH_BASE = '/api/v1/user/auth/web'
const USER_BASE = '/api/v1/user/users'
const ADMIN_USER_BASE = '/api/v1/user/admin/users'
const ITEM_BASE = '/api/v1/item/items'

// API 경로 모음 = 경로가 수정 될 경우 해당 파일만 수정하는 방향
export const ENDPOINTS = {
  auth: {
    login: `${AUTH_BASE}/login`,
    refresh: `${AUTH_BASE}/refresh`,
    logout: `${AUTH_BASE}/logout`,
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
} as const
