import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Modal, ModalClose } from '@/shared/ui/modal'
import { Button } from '@/shared/ui/button'
// 확인 모달 공통 모양(X 버튼, 가운데 정렬) => 정지 확인 모달과 같은 모양
import * as modalStyles from './UserStatusModal/UserStatusModal.css'

const CLOSE_ICON_SIZE = 18

type Props = {
  onStay: () => void // 계속 작성: 이 모달만 닫고 입력값은 그대로
  onLeave: () => void // 나가기: 작성 중인 모달까지 닫음
}

// 작성 중인 폼을 저장하지 않고 닫으려 할 때 확인
// X, ESC, 바깥 클릭은 모두 "계속 작성"으로 처리 => 실수로 입력값을 잃지 않게
export default function LeaveConfirmModal({ onStay, onLeave }: Props) {
  const handleOpenChange = (open: boolean) => {
    if (!open) onStay()
  }

  return (
    <Modal
      open
      onOpenChange={handleOpenChange}
      title="작성을 취소하시겠습니까?"
      description="입력한 내용은 저장되지 않습니다."
      className={modalStyles.content}
    >
      <ModalClose asChild>
        <button type="button" className={modalStyles.closeButton} aria-label="닫기">
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE} height={CLOSE_ICON_SIZE} />
        </button>
      </ModalClose>
      <div className={modalStyles.actions}>
        <Button variant="secondary" size="medium" onClick={onStay}>
          계속 작성
        </Button>
        <Button size="medium" onClick={onLeave}>
          나가기
        </Button>
      </div>
    </Modal>
  )
}
