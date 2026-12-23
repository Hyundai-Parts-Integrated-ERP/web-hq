import { useRef } from 'react'
import { DropdownMenu } from 'radix-ui'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import type { PurchaseOrderSummary } from '../../model/types'
import * as styles from './PurchaseOrderRowMenu.css'
import type { MenuItem, PurchaseOrderRowAction } from './rowMenuItems'

const ICON_SIZE_PX = 18
const MENU_ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

type Props = {
  order: PurchaseOrderSummary
  items: MenuItem[]
  onAction: (action: PurchaseOrderRowAction, order: PurchaseOrderSummary) => void
  disabled?: boolean // 새 목록을 받는 중 => 이전 목록의 주문에 작업하지 않게
}

// 줄 끝 ⋯ 버튼 => getRowMenuItems로 고른 동작 (상세는 줄이나 PO 번호를 누르면 열림)
export default function PurchaseOrderRowMenu({ order, items, onAction, disabled = false }: Props) {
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
          {items.map((item) => (
            <DropdownMenu.Item
              key={item.action}
              className={item.isDanger ? `${styles.item} ${styles.dangerItem}` : styles.item}
              onSelect={selectAction(item.action)}
            >
              <span className={styles.label}>
                <img src={item.icon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
                {item.label}
              </span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
