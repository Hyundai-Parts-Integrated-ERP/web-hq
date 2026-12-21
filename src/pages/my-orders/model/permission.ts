import type { Role } from '@/entities/session'
import type { SalesOrderStatus } from './types'

type CancelTarget = { status: SalesOrderStatus; requestedBy: string }
type Viewer = { role: Role; employeeNumber: string } | null

// 승인 대기 취소
// 지점장 : 자기 지점 요청 모두 / 지점 직원 : 본인이 작성한 요청만
export function canCancelMyOrder(order: CancelTarget, user: Viewer) {
  if (!user || order.status !== 'REQUESTED') return false
  return user.role === 'BRANCH_MANAGER' || order.requestedBy === user.employeeNumber
}
