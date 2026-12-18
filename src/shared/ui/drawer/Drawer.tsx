import { type ReactNode, useRef } from 'react'
import { Dialog } from 'radix-ui'
import closeIcon from '../../assets/icons/line/close.svg'
import { rememberFocusSource, returnFocus } from '../../lib/returnFocus'
import * as styles from './Drawer.css'

const CLOSE_ICON_SIZE_PX = 20

type Props = {
  open: boolean
  // Esc 및 외부 화면 클릭 시 false로 호출 => 닫을지는 부모가 정함
  onOpenChange: (open: boolean) => void
  title: string
  titleAddon?: ReactNode // 제목 옆(상태 배지 등)
  footer?: ReactNode // 아래 버튼 줄(취소, 저장 등)
  children: ReactNode
  // 닫을 때 돌아갈 곳을 부모가 보관할 때 사용 (불러오는 중 서랍 => 내용 서랍처럼 서랍이 바뀌는 경우)
  // 둘 다 넘기면 처음 기억한 곳을 부모가 들고 있음 => 서랍이 바뀌어도 유지
  returnFocusTo?: HTMLElement | null
  onReturnFocusToChange?: (element: HTMLElement) => void
}

// 화면 오른쪽에서 열리는 서랍 (사용자, 부품, 공급사 상세)
// Esc 및 외부 화면 클릭 닫기, 포커스 가두기는 Radix Dialog가 처리
export default function Drawer({
  open,
  onOpenChange,
  title,
  titleAddon,
  footer,
  children,
  returnFocusTo,
  onReturnFocusToChange,
}: Props) {
  // trigger 없이 열어서 Radix가 닫을 때 돌아갈 곳을 모름
  // 열기 직전 포커스 위치를 기억을 해두어야 함
  // 부모가 보관하지 않으면 이 서랍이 직접 기억
  const ownReturnFocusRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // 첫 입력 칸 대신 열리는 창에 포커스 => 열리자마자 칸에 테두리가 생기지 않음
  // Tab을 누르면 첫 칸으로
  const handleOpenAutoFocus = (event: Event) => {
    // 이미 기억한 곳이 있으면 유지, 포커스가 빠진 상태(body)는 기억하지 않음
    // => 앞 서랍이 사라지며 포커스가 body로 빠진 뒤에 열려도 처음 위치로 돌아감
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) {
      rememberFocusSource(active)
      if (!onReturnFocusToChange) ownReturnFocusRef.current = active
      else if (!returnFocusTo) onReturnFocusToChange(active)
    }
    event.preventDefault()
    contentRef.current?.focus()
  }

  // 닫으면 열기 직전에 있던 곳(누른 줄 등)으로 포커스를 돌려줌
  const handleCloseAutoFocus = (event: Event) => {
    event.preventDefault()
    const target = onReturnFocusToChange ? returnFocusTo : ownReturnFocusRef.current
    returnFocus(target)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          ref={contentRef}
          className={styles.content}
          onOpenAutoFocus={handleOpenAutoFocus}
          onCloseAutoFocus={handleCloseAutoFocus}
          aria-describedby={undefined} // 설명 문단이 없음 => Radix 경고를 막기 위해 비움
        >
          <header className={styles.header}>
            <Dialog.Title className={styles.title}>{title}</Dialog.Title>
            {titleAddon}
            <Dialog.Close className={styles.closeButton} aria-label="닫기">
              <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
            </Dialog.Close>
          </header>
          <div className={styles.body}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
