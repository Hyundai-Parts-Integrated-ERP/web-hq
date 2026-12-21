import closeIcon from '@/shared/assets/icons/line/close.svg'
import { confirmModalStyles, ModalClose } from '@/shared/ui/modal'

const CLOSE_ICON_SIZE_PX = 18

// 오른쪽 위 X (처리 중에는 막음)
export default function ModalCloseButton({ disabled }: { disabled: boolean }) {
  return (
    <ModalClose asChild>
      <button
        type="button"
        className={confirmModalStyles.closeButton}
        disabled={disabled}
        aria-label="닫기"
      >
        <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
      </button>
    </ModalClose>
  )
}
