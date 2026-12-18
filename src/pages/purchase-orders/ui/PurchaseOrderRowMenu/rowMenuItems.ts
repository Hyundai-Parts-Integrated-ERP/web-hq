import checkIcon from '@/shared/assets/icons/line/check-gray.svg'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import packageIcon from '@/shared/assets/icons/line/package.svg'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import type { PurchaseOrderStatus } from '../../model/types'

export type PurchaseOrderRowAction = 'edit' | 'confirm' | 'receive' | 'cancel'

export type MenuItem = {
  action: PurchaseOrderRowAction
  label: string
  icon: string
  isDanger?: boolean // 되돌릴 수 없는 동작 => 코랄 글자
}

const EDIT_ITEM: MenuItem = { action: 'edit', label: '수정', icon: rightIcon }
const CONFIRM_ITEM: MenuItem = { action: 'confirm', label: '확정', icon: checkIcon }
const RECEIVE_ITEM: MenuItem = { action: 'receive', label: '입고 처리', icon: packageIcon }
const CANCEL_ITEM: MenuItem = { action: 'cancel', label: '취소', icon: closeIcon, isDanger: true }

// 작성 중은 수정, 확정 / 입고 대기는 입고 처리 (상세 화면 버튼과 같음)
const ITEMS_BY_STATUS: Partial<Record<PurchaseOrderStatus, MenuItem[]>> = {
  DRAFT: [EDIT_ITEM, CONFIRM_ITEM],
  CONFIRMED: [RECEIVE_ITEM],
}

// 줄 메뉴 항목: 취소는 ADMIN, HQ_MANAGER만 / 입고 완료, 취소 주문은 할 일이 없어 undefined (메뉴 없음)
export function getRowMenuItems(status: PurchaseOrderStatus, canCancel: boolean) {
  const items = ITEMS_BY_STATUS[status]
  if (!items) return undefined
  return canCancel ? [...items, CANCEL_ITEM] : items
}
