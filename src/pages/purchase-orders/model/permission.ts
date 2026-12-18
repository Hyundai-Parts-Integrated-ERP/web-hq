import type { Role } from '@/entities/session'

// 서버와 같음: 조회, 작성, 수정, 확정, 입고는 본사 3역할 모두, 취소는 ADMIN, HQ_MANAGER만 (매니저 승인 사항)
const CANCEL_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER']

export const canCancelPurchaseOrder = (role: Role | undefined) =>
  !!role && CANCEL_ROLES.includes(role)
