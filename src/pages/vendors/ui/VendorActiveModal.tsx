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
import { getChangeVendorErrorMessage } from '../model/errorMessage'
import type { Vendor } from '../model/types'
import { useChangeVendorActive } from '../model/useChangeVendorActive'

const CLOSE_ICON_SIZE_PX = 18

export type ActiveAction = 'deactivate' | 'activate'

// 활성 변경에 필요한 값 (목록 한 줄, 상세 둘 다 가지고 있음)
export type VendorActiveTarget = Pick<Vendor, 'code' | 'name' | 'active' | 'version'>

// 동작별 차이는 문구와 보낼 값뿐이므로 표로 관리
// 서버: 비활성 공급사는 새 구매 주문 작성, 확정에서 빠지고, 이미 확정된 주문의 입고, 취소는 그대로 가능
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
    title: '공급사를 비활성으로 바꾸시겠습니까?',
    note: '새 구매 주문에서 고를 수 없습니다.\n입고 대기 중인 주문은 그대로 입고할 수 있습니다.',
    noteTone: 'warning',
    confirmLabel: '비활성',
    variant: 'dangerWeak', // 되돌릴 수 있지만 새 구매 주문에서 빠지는 동작 => 빨간 글자
    active: false,
  },
  activate: {
    title: '공급사를 다시 활성으로 바꾸시겠습니까?',
    note: '새 구매 주문에 다시 고를 수 있습니다.',
    noteTone: 'default',
    confirmLabel: '활성',
    variant: 'primary',
    active: true,
  },
}

type Props = {
  action: ActiveAction
  vendor: VendorActiveTarget // 최신 공급사 (version을 그대로 보냄)
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 요청 중 상태는 이 모달 안에서만 바뀜
export default function VendorActiveModal({ action, vendor, onClose }: Props) {
  const { mutate, isPending, error } = useChangeVendorActive(onClose)
  const { title, note, noteTone, confirmLabel, variant, active } = ACTION_CONFIG[action]

  // 다른 사람이 먼저 바꿔서 이미 그 상태면 확인 버튼을 막음 => 같은 요청을 다시 보내지 않게
  const isAlreadyChanged = vendor.active === active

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
          { label: '공급사', value: vendor.name },
          { label: '코드', value: vendor.code },
        ]}
        note={note}
        noteTone={noteTone}
      />
      {error && (
        <p role="alert" className={styles.error}>
          {getChangeVendorErrorMessage(error)}
        </p>
      )}
      <div className={`${styles.actions} ${summaryModalStyles.actions}`}>
        <Button variant="secondary" size="medium" onClick={onClose} disabled={isPending}>
          취소
        </Button>
        <Button
          variant={variant}
          size="medium"
          onClick={() => mutate({ code: vendor.code, active, version: vendor.version })}
          isLoading={isPending}
          disabled={isAlreadyChanged}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
