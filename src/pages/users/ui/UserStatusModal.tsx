import type { UserRowAction } from './UserRowMenu/UserRowMenu'
import type { AdminUserSummary } from '../model/types'
import type { ChangeUserStatusRequest } from '../api/changeUserStatus'
import { useChangeUserStatus } from '../model/useChangeUserStatus'
import {
  confirmModalStyles as styles,
  Modal,
  ModalClose,
  ModalSummary,
  summaryModalStyles,
  type NoteTone,
} from '@/shared/ui/modal'
import { getChangeStatusErrorMessage } from '../model/errorMessage'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'

const CLOSE_ICON_SIZE_PX = 18

export type StatusAction = Extract<UserRowAction, 'suspend' | 'activate'>

// 동작별 차이는 문구와 전송 상태뿐이므로 테이블로 관리
const ACTION_CONFIG: Record<
  StatusAction,
  {
    title: string
    note: string // 확인하면 어떻게 되는지 (대상은 요약 상자에)
    noteTone: NoteTone // 쓸 수 없게 되는 쪽(비활성, 정지)만 warning
    confirmLabel: string
    status: ChangeUserStatusRequest['status']
  }
> = {
  suspend: {
    title: '해당 사용자를 정지하시겠습니까?',
    note: '정지가 될 경우 로그인할 수 없습니다.',
    noteTone: 'warning',
    confirmLabel: '정지',
    status: 'SUSPENDED',
  },
  activate: {
    title: '정지를 해제하시겠습니까?',
    note: '다시 로그인할 수 있습니다.',
    noteTone: 'default',
    confirmLabel: '정지 해제',
    status: 'ACTIVE',
  },
}

type Props = {
  action: StatusAction
  user: AdminUserSummary
  onClose: () => void
}

// 열려 있을 경우에만 그려짐 => 요청 중 상태는 이 모달 안에서만 변경
// 요청하는 동안 표와 페이지는 다시 그려지지 않음
export default function UserStatusModal({ action, user, onClose }: Props) {
  const { mutate, isPending, error } = useChangeUserStatus(onClose)
  const { title, note, noteTone, confirmLabel, status } = ACTION_CONFIG[action]

  // 다른 관리자가 먼저 변경하여 목록이 새로 고쳐졌을시 true => 같은 요청을 다시 보내지 않게 확인 버튼으로 변경
  const isAlreadyChanged = user.status === status
  const handleOpenChange = (open: boolean) => {
    // 요청 중에는 닫지 않음
    if (open || isPending) return
    onClose()
  }
  const handleConfirm = () => {
    mutate({ employeeNumber: user.employeeNumber, status })
  }
  return (
    <Modal
      open
      onOpenChange={handleOpenChange}
      title={title}
      className={`${styles.content} ${summaryModalStyles.content}`}
    >
      <ModalClose asChild>
        <button type="button" className={styles.closeButton} disabled={isPending} aria-label="닫기">
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
        </button>
      </ModalClose>
      <ModalSummary
        items={[
          { label: '이름', value: user.name },
          { label: '사번', value: user.employeeNumber },
        ]}
        note={note}
        noteTone={noteTone}
      />
      {error && (
        <p role="alert" className={styles.error}>
          {getChangeStatusErrorMessage(error)}
        </p>
      )}
      <div className={`${styles.actions} ${summaryModalStyles.actions}`}>
        <Button
          size="medium"
          onClick={handleConfirm}
          isLoading={isPending}
          disabled={isAlreadyChanged}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
