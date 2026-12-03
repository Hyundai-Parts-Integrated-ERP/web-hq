import type { ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import * as styles from './Modal.css'

type Props = {
  /** 누르면 모달이 열리는 요소. 넘기면 열림 상태를 Radix가 관리해서 useState가 불필요 */
  trigger?: ReactNode
  /** 바깥에서 열림 상태를 직접 관리할 때만 사용 */
  open?: boolean
  /** 열리거나 닫힐 때 호출. 닫힐 때 폼 초기화 등에 사용 */
  onOpenChange?: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
}

/** ESC 및 바깥 클릭 닫기, 포커스 가두기는 Radix Dialog가 처리 */
export default function Modal({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  children,
}: Props) {
  // 설명이 없으면 Radix 경고를 막기 위해 aria 부분을 비움
  const descriptionProps = description ? {} : { 'aria-describedby': undefined }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.content} {...descriptionProps}>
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
