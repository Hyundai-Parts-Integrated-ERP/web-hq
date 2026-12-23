import type { Role } from '@/entities/session'

// 기획(IV-01, IV-02): 재고 조정, 안전재고 설정은 ADMIN, HQ_MANAGER만 (서버도 같음)
const STOCK_MANAGER_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER']

export const canManageStock = (role: Role | undefined) =>
  !!role && STOCK_MANAGER_ROLES.includes(role)
