import checkIcon from '@/shared/assets/icons/line/check-gray.svg'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { canCancelMyOrder } from '../../model/permission'
import type { SalesOrderSummary } from '../../model/types'

export type MyOrderRowAction = 'receive' | 'cancel'

export type MenuItem = {
  action: MyOrderRowAction
  label: string
  icon: string
  isDanger?: boolean // 되돌릴 수 없는 동작 => 코랄 글자
}

const RECEIVE_ITEM: MenuItem = { action: 'receive', label: '입고 확인', icon: checkIcon }
const CANCEL_ITEM: MenuItem = {
  action: 'cancel',
  label: '요청 취소',
  icon: closeIcon,
  isDanger: true,
}

type Viewer = Parameters<typeof canCancelMyOrder>[1]

// 도착 대기: 입고 확인 / 승인 대기: 요청 취소 (지점장은 모두, 직원은 본인 것만)
// 입고 완료, 거절, 취소, 남의 승인 대기(직원)는 할 일이 없어 undefined (메뉴 없음)
export function getRowMenuItems(order: SalesOrderSummary, user: Viewer) {
  if (order.status === 'APPROVED') return [RECEIVE_ITEM]
  if (canCancelMyOrder(order, user)) return [CANCEL_ITEM]
  return undefined
}
