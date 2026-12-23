import { useRef, type ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { rememberFocusSource, returnFocus } from '../../lib/returnFocus'
import * as styles from './Modal.css'

type Props = {
  // 누르면 모달이 열리는 요소. 넘기면 열림 상태를 Radix가 관리해서 useState가 불필요
  trigger?: ReactNode
  // 바깥에서 열림 상태를 직접 관리할 때만 사용
  open?: boolean
  // 열리거나 닫힐 때 호출. 닫힐 때 폼 초기화 등에 사용
  onOpenChange?: (open: boolean) => void
  title: string
  description?: string
  // 모달 상자에 덧붙일 스타일 (예: 확인 모달만 글자 가운데 정렬)
  className?: string
  children: ReactNode
}

// ESC 및 바깥 클릭 닫기, 포커스 가두기는 Radix Dialog가 처리
export default function Modal({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
}: Props) {
  // 설명이 없으면 Radix 경고를 막기 위해 aria 부분을 비움
  const descriptionProps = description ? {} : { 'aria-describedby': undefined }

  // trigger 없이 열면 Radix가 닫을 때 돌아갈 곳을 몰라서, 열기 직전 포커스 위치를 기억
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // trigger 없이 여는 모달(확인 모달 등)은 첫 버튼 대신 모달 상자에 포커스
  // => 열리자마자 버튼에 포커스 테두리가 생기지 않고, Enter를 바로 눌러도 아무 버튼도 실행되지 않음
  // Tab을 누르면 첫 버튼으로 이동
  const handleOpenAutoFocus = (event: Event) => {
    if (trigger) return
    const active = document.activeElement
    returnFocusRef.current = active instanceof HTMLElement ? active : null
    if (returnFocusRef.current) rememberFocusSource(returnFocusRef.current)
    event.preventDefault()
    contentRef.current?.focus()
  }

  const handleCloseAutoFocus = (event: Event) => {
    if (trigger) return
    event.preventDefault()
    returnFocus(returnFocusRef.current)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          ref={contentRef}
          className={className ? `${styles.content} ${className}` : styles.content}
          onOpenAutoFocus={handleOpenAutoFocus}
          onCloseAutoFocus={handleCloseAutoFocus}
          {...descriptionProps}
        >
          <Dialog.Title className={styles.title}>{title}</Dialog.Title>
          {description && (
            <Dialog.Description className={styles.description}>{description}</Dialog.Description>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
