import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles, Modal, ModalClose, ModalNote } from '@/shared/ui/modal'
import * as styles from './PurchaseOrderActionModal/PurchaseOrderActionModal.css'

const CLOSE_ICON_SIZE_PX = 18

type Props = {
  changes: string[] // 바뀐 품목 한 줄씩 (formatPriceChange 또는 서버 PRICE_CHANGED 사유)
  isPending: boolean
  error?: string
  onApply: () => void // 변동된 단가로 확정
  onClose: () => void // 확정하지 않음 (단가는 이미 새로 저장된 작성 중 상태로 남음)
}

// 단가 변동 확인 (팀 결정): 바뀐 단가를 보여주고 확인하면 그 단가로 바로 확정
// => 반려하고 주문서를 다시 쓰는 과정 없이 한 번에 처리
export default function PriceChangedModal({ changes, isPending, error, onApply, onClose }: Props) {
  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    onClose()
  }

  return (
    <Modal
      open
      onOpenChange={handleOpenChange}
      title="가격이 변동되었습니다"
      className={styles.content}
    >
      <ModalClose asChild>
        <button
          type="button"
          className={confirmModalStyles.closeButton}
          disabled={isPending}
          aria-label="닫기"
        >
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
        </button>
      </ModalClose>
      {/* 바뀐 품목은 회색 상자에 한 줄씩, 안내는 그 아래 문단 */}
      <div className={styles.form}>
        <ul className={styles.changeBox}>
          {changes.map((change) => (
            <li key={change} className={styles.summaryValue}>
              {change}
            </li>
          ))}
        </ul>
        <ModalNote>확인하면 변동된 가격으로 확정합니다.</ModalNote>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.actions}>
        <Button size="medium" onClick={onApply} isLoading={isPending}>
          확인
        </Button>
      </div>
    </Modal>
  )
}
