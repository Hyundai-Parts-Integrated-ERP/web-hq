import { useRef } from 'react'
import { DropdownMenu } from 'radix-ui'
import checkIcon from '@/shared/assets/icons/line/check.svg'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import type { PurchaseOrderSummary } from '../../model/types'
import * as styles from './PurchaseOrderRowMenu.css'

const ICON_SIZE_PX = 18
const MENU_ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

export type PurchaseOrderRowAction = 'edit' | 'confirm'

type Props = {
  order: PurchaseOrderSummary
  onAction: (action: PurchaseOrderRowAction, order: PurchaseOrderSummary) => void
  disabled?: boolean // 새 목록을 받는 중 => 이전 목록의 주문에 작업하지 않게
}

// 줄 끝 ⋯ 버튼 => 수정, 확정 (작성 중인 주문에만 그림)
// 상세, 입고 처리, 취소는 상세 화면 작업(PO-03)에서 추가
export default function PurchaseOrderRowMenu({ order, onAction, disabled = false }: Props) {
  // 마우스로 열고 닫으면 ⋯ 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  // 고른 동작은 메뉴가 완전히 닫힌 뒤 실행
  // => 모달이 메뉴보다 먼저 열리면 모달을 닫을 때 포커스가 ⋯ 버튼으로 돌아오지 못함
  const selectedActionRef = useRef<PurchaseOrderRowAction | null>(null)

  const handleCloseAutoFocus = (event: Event) => {
    onCloseAutoFocus(event)
    const action = selectedActionRef.current
    selectedActionRef.current = null
    if (action) onAction(action, order)
  }

  const selectAction = (action: PurchaseOrderRowAction) => () => {
    selectedActionRef.current = action
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={`${order.poNumber} 메뉴`}
        disabled={disabled}
        {...triggerProps}
      >
        <img src={moreIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={styles.content}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <DropdownMenu.Item className={styles.item} onSelect={selectAction('edit')}>
            <span className={styles.label}>
              <img src={rightIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              수정
            </span>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={styles.item} onSelect={selectAction('confirm')}>
            <span className={styles.label}>
              <img src={checkIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              확정
            </span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
