import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import {
  confirmModalStyles as styles,
  Modal,
  ModalClose,
  ModalSummary,
  summaryModalStyles,
  type NoteTone,
} from '@/shared/ui/modal'
import { getChangeActiveErrorMessage } from '../model/errorMessage'
import type { Part } from '../model/types'
import { useChangePartActive } from '../model/useChangePartActive'

const CLOSE_ICON_SIZE_PX = 18

export type ActiveAction = 'deactivate' | 'activate'

// 동작별 차이는 문구와 보낼 값뿐이므로 표로 관리
// 설명은 부품명 뒤 받침에 따라 조사가 달라져서 부품을 한 줄, 안내를 다음 줄로 나눔
const ACTION_CONFIG: Record<
  ActiveAction,
  {
    title: string
    note: string // 확인하면 어떻게 되는지 (대상은 요약 상자에)
    noteTone: NoteTone // 쓸 수 없게 되는 쪽(비활성, 정지)만 warning
    confirmLabel: string
    variant: 'dangerWeak' | 'primary'
    active: boolean
  }
> = {
  deactivate: {
    title: '부품을 비활성으로 바꾸시겠습니까?',
    note: '이후 구매 주문 및 발주 목록에 표시되지 않습니다.',
    noteTone: 'warning',
    confirmLabel: '비활성',
    variant: 'dangerWeak', // 되돌릴 수 있지만 새 거래에서 빠지는 동작 => 빨간 글자
    active: false,
  },
  activate: {
    title: '부품을 다시 활성으로 바꾸시겠습니까?',
    note: '새 구매 주문, 발주에 다시 쓸 수 있습니다.',
    noteTone: 'default',
    confirmLabel: '활성',
    variant: 'primary',
    active: true,
  },
}

type Props = {
  action: ActiveAction
  part: Part // 최신 부품 (version을 그대로 보냄)
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 요청 중 상태는 이 모달 안에서만 바뀜
export default function PartActiveModal({ action, part, onClose }: Props) {
  const { mutate, isPending, error } = useChangePartActive(onClose)
  const { title, note, noteTone, confirmLabel, variant, active } = ACTION_CONFIG[action]

  // 다른 사람이 먼저 바꿔서 이미 그 상태면 확인 버튼을 막음 => 같은 요청을 다시 보내지 않게
  const isAlreadyChanged = part.active === active

  const handleOpenChange = (open: boolean) => {
    // 요청 중에는 닫지 않음
    if (open || isPending) return
    onClose()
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
          { label: '부품', value: part.name },
          { label: 'SKU', value: part.sku },
        ]}
        note={note}
        noteTone={noteTone}
      />
      {error && (
        <p role="alert" className={styles.error}>
          {getChangeActiveErrorMessage(error)}
        </p>
      )}
      <div className={`${styles.actions} ${summaryModalStyles.actions}`}>
        <Button variant="secondary" size="medium" onClick={onClose} disabled={isPending}>
          취소
        </Button>
        <Button
          variant={variant}
          size="medium"
          onClick={() => mutate({ sku: part.sku, active, version: part.version })}
          isLoading={isPending}
          disabled={isAlreadyChanged}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
