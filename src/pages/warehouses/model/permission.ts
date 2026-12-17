import type { Role } from '@/entities/session'

// 기획(WH-01 권한 요약), 서버와 같음: 등록, 수정, 비활성은 ADMIN, HQ_MANAGER만, 나머지는 조회만
const WAREHOUSE_MANAGER_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER']

export const canManageWarehouses = (role: Role | undefined) =>
  !!role && WAREHOUSE_MANAGER_ROLES.includes(role)
