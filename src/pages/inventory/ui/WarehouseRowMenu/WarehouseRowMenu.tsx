import { useRef } from 'react'
import { DropdownMenu } from 'radix-ui'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import * as styles from './WarehouseRowMenu.css'

const ICON_SIZE_PX = 18
const MENU_OFFSET_PX = 4

type Action = 'adjust' | 'threshold'

type Props = {
  warehouseName: string
  canAdjust: boolean // 비활성 부품은 서버가 조정을 막음 => 항목을 끔 (안전재고는 설정 가능)
  onAdjust: () => void
  onEditThreshold: () => void
}

// 서랍 창고 줄 끝 ⋯ 버튼 => 재고 조정, 안전재고 설정 (부품 마스터 행 메뉴와 같은 모양, 권한자만 보임)
export default function WarehouseRowMenu({
  warehouseName,
  canAdjust,
  onAdjust,
  onEditThreshold,
}: Props) {
  // 마우스로 열고 닫으면 ⋯ 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  // 고른 동작은 메뉴가 완전히 닫힌 뒤 실행 => 모달을 닫을 때 포커스가 ⋯ 버튼으로 돌아옴
  const selectedActionRef = useRef<Action | null>(null)

  const handleCloseAutoFocus = (event: Event) => {
    onCloseAutoFocus(event)
    const action = selectedActionRef.current
    selectedActionRef.current = null
    if (action === 'adjust') onAdjust()
    if (action === 'threshold') onEditThreshold()
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={`${warehouseName} 메뉴`}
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
          <DropdownMenu.Item
            className={styles.item}
            disabled={!canAdjust}
            onSelect={() => {
              selectedActionRef.current = 'adjust'
            }}
          >
            재고 조정
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={styles.item}
            onSelect={() => {
              selectedActionRef.current = 'threshold'
            }}
          >
            안전재고 설정
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
