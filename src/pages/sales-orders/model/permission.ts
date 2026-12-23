import type { Role } from '@/entities/session'

// 기획 SO-01 권한: 조회는 본사 3역할 모두, 승인·거절은 ADMIN, HQ_MANAGER만
// 취소는 기획에 없어 구매 주문 취소와 같이 ADMIN, HQ_MANAGER만 (예약 재고를 푸는 동작)
// 서버는 본사(HQ)인지만 봄 => HQ_STAFF는 화면에서 버튼을 숨겨 막음
const DECIDE_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER']

export const canDecideSalesOrder = (role: Role | undefined) => !!role && DECIDE_ROLES.includes(role)
