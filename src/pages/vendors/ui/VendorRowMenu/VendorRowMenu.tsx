import { useRef } from 'react'
import { DropdownMenu } from 'radix-ui'
import lockIcon from '@/shared/assets/icons/line/lock.svg'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import resetIcon from '@/shared/assets/icons/line/reset.svg'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import type { VendorSummary } from '../../model/types'
import * as styles from './VendorRowMenu.css'

const ICON_SIZE_PX = 18
const MENU_ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

export type VendorRowAction = 'detail' | 'deactivate' | 'activate'

type Props = {
  vendor: VendorSummary
  onAction: (action: VendorRowAction, vendor: VendorSummary) => void
  disabled?: boolean // 새 목록을 받는 중 => 이전 목록의 공급사에 작업하지 않게
}

// 줄 끝 ⋯ 버튼 => 상세, 비활성으로 바꾸기 / 다시 활성으로
// 활성 공급사에는 비활성만, 비활성 공급사에는 다시 활성만 보여줌
export default function VendorRowMenu({ vendor, onAction, disabled = false }: Props) {
  // 마우스로 열고 닫으면 ⋯ 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  // 고른 동작은 메뉴가 완전히 닫힌 뒤 실행
  // => 모달이 메뉴보다 먼저 열리면 모달을 닫을 때 포커스가 ⋯ 버튼으로 돌아오지 못함
  const selectedActionRef = useRef<VendorRowAction | null>(null)

  const handleCloseAutoFocus = (event: Event) => {
    onCloseAutoFocus(event)
    const action = selectedActionRef.current
    selectedActionRef.current = null
    if (action) onAction(action, vendor)
  }

  const selectAction = (action: VendorRowAction) => () => {
    selectedActionRef.current = action
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={`${vendor.name} 메뉴`}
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
          <DropdownMenu.Item className={styles.item} onSelect={selectAction('detail')}>
            <span className={styles.label}>
              <img src={rightIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              상세 보기
            </span>
          </DropdownMenu.Item>

          {vendor.active ? (
            <DropdownMenu.Item
              className={`${styles.item} ${styles.dangerItem}`}
              onSelect={selectAction('deactivate')}
            >
              <span className={styles.label}>
                <img src={lockIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
                비활성으로 바꾸기
              </span>
            </DropdownMenu.Item>
          ) : (
            <DropdownMenu.Item className={styles.item} onSelect={selectAction('activate')}>
              <span className={styles.label}>
                <img src={resetIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
                다시 활성으로
              </span>
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
