import checkIcon from '@/shared/assets/icons/line/check-gray.svg'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import type { SalesOrderStatus } from '../../model/types'

export type SalesOrderRowAction = 'approve' | 'reject' | 'cancel'

export type MenuItem = {
  action: SalesOrderRowAction
  label: string
  icon: string
  isDanger?: boolean // 되돌릴 수 없는 동작 => 코랄 글자
}

const APPROVE_ITEM: MenuItem = { action: 'approve', label: '승인', icon: checkIcon }
const REJECT_ITEM: MenuItem = { action: 'reject', label: '거절', icon: closeIcon, isDanger: true }
const CANCEL_ITEM: MenuItem = { action: 'cancel', label: '취소', icon: closeIcon, isDanger: true }

// 승인 대기는 승인, 거절 / 입고 대기는 취소 (상세 화면 버튼과 같음)
// 승인 대기 취소는 서버가 받지만 본사 화면에는 두지 않음 => 본사가 요청을 끝낼 때는 사유가 남는 거절로
const ITEMS_BY_STATUS: Partial<Record<SalesOrderStatus, MenuItem[]>> = {
  REQUESTED: [APPROVE_ITEM, REJECT_ITEM],
  APPROVED: [CANCEL_ITEM],
}

// 줄 메뉴 항목: ADMIN, HQ_MANAGER만 (HQ_STAFF는 조회만) / 입고 완료, 거절, 취소는 할 일이 없어 undefined (메뉴 없음)
export function getRowMenuItems(status: SalesOrderStatus, canDecide: boolean) {
  if (!canDecide) return undefined
  return ITEMS_BY_STATUS[status]
}
