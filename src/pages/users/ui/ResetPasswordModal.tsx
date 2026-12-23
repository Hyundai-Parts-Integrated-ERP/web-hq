import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles as modalStyles, Modal, ModalClose } from '@/shared/ui/modal'
import { getResetPasswordErrorMessage } from '../model/errorMessage'
import type { AdminUserSummary } from '../model/types'
import { useResetUserPassword } from '../model/useResetUserPassword'
import TemporaryPassword from './TemporaryPassword/TemporaryPassword'
import { resultContent } from './TemporaryPassword/TemporaryPassword.css'
// 확인 모달 공통 모양(가운데 정렬, X 버튼, 버튼 줄)은 정지 모달과 같이 씀

const CLOSE_ICON_SIZE_PX = 18
// 초기화할 사용자 : 목록에서 찾지 않고 이름, 사번을 따로 기억
export type ResetPasswordTarget = Pick<AdminUserSummary, 'employeeNumber' | 'name'>

type Props = {
  user: ResetPasswordTarget
  onClose: () => void
}
// GitHub 토큰처럼 임시 비밀번호는 발급 직후 한번만 보여줌
// 열려 있을 때만 그려짐
export default function ResetPasswordModal({ user, onClose }: Props) {
  const { mutate, data, isPending, error } = useResetUserPassword()
  const handleOpenChange = (open: boolean) => {
    //발급된 임시 비밀번호를 못 보고 닫지 않게
    if (open || isPending) return
    onClose()
  }
  const { title, description } = data
    ? {
        title: '임시 비밀번호가 발급되었습니다.',
        description: `이 창을 닫으면 다시 볼 수 없습니다.`,
      }
    : {
        title: '비밀번호를 초기화 하시겠습니까?',
        description: `${user.name}(${user.employeeNumber}) 님의 비밀번호를 초기화하고\n임시 비밀번호를 발급합니다.`,
      }

  return (
    <Modal
      open
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      // 발급 뒤에는 왼쪽 정렬 결과 화면 (확인 단계는 가운데 정렬 확인 모달)
      className={data ? `${modalStyles.content} ${resultContent}` : modalStyles.content}
    >
      <ModalClose asChild>
        <button
          type="button"
          className={modalStyles.closeButton}
          disabled={isPending}
          aria-label="닫기"
        >
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
        </button>
      </ModalClose>
      {data ? (
        <TemporaryPassword password={data.temporaryPassword} onClose={onClose} />
      ) : (
        <ResetConfirm
          onConfirm={() => mutate(user.employeeNumber)}
          isPending={isPending}
          error={error}
        />
      )}
    </Modal>
  )
}

type ResetConfirmProps = {
  onConfirm: () => void
  isPending: boolean
  error: Error | null
}

// 1단계 : 초기화 확인
function ResetConfirm({ onConfirm, isPending, error }: ResetConfirmProps) {
  return (
    <>
      {error && (
        <p role="alert" className={modalStyles.error}>
          {getResetPasswordErrorMessage(error)}
        </p>
      )}
      <div className={modalStyles.actions}>
        <Button size="medium" onClick={onConfirm} isLoading={isPending}>
          초기화
        </Button>
      </div>
    </>
  )
}
