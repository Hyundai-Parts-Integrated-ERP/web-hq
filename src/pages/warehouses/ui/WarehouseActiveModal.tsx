import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles as styles, Modal, ModalClose } from '@/shared/ui/modal'
import { getChangeWarehouseActiveErrorMessage } from '../model/errorMessage'
import type { Warehouse } from '../model/types'
import { useChangeWarehouseActive } from '../model/useChangeWarehouseActive'

const CLOSE_ICON_SIZE_PX = 18

export type ActiveAction = 'deactivate' | 'activate'

// 동작별 차이는 문구와 보낼 값뿐이므로 표로 관리
// 서버: 비활성 창고의 재고와 이력은 남고, 새 입출고 대상에서만 빠짐
const ACTION_CONFIG: Record<
  ActiveAction,
  {
    title: string
    description: (warehouse: Warehouse) => string
    confirmLabel: string
    variant: 'dangerWeak' | 'primary'
    active: boolean
  }
> = {
  deactivate: {
    title: '창고를 비활성으로 바꾸시겠습니까?',
    description: ({ name, code }) =>
      `${name} (${code})\n새 입출고에서 빠집니다. 재고와 이력은 그대로 남습니다.`,
    confirmLabel: '비활성',
    variant: 'dangerWeak', // 되돌릴 수 있지만 새 입출고에서 빠지는 동작 => 빨간 글자
    active: false,
  },
  activate: {
    title: '창고를 다시 활성으로 바꾸시겠습니까?',
    description: ({ name, code }) => `${name} (${code})\n새 입출고에 다시 쓸 수 있습니다.`,
    confirmLabel: '활성',
    variant: 'primary',
    active: true,
  },
}

type Props = {
  action: ActiveAction
  warehouse: Warehouse // 최신 창고 (version을 그대로 보냄)
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 요청 중 상태는 이 모달 안에서만 바뀜
export default function WarehouseActiveModal({ action, warehouse, onClose }: Props) {
  const { mutate, isPending, error } = useChangeWarehouseActive(onClose)
  const { title, description, confirmLabel, variant, active } = ACTION_CONFIG[action]

  // 다른 사람이 먼저 바꿔서 이미 그 상태면 확인 버튼을 막음 => 같은 요청을 다시 보내지 않게
  const isAlreadyChanged = warehouse.active === active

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
      description={description(warehouse)}
      className={styles.content}
    >
      <ModalClose asChild>
        <button type="button" className={styles.closeButton} disabled={isPending} aria-label="닫기">
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
        </button>
      </ModalClose>
      {error && (
        <p role="alert" className={styles.error}>
          {getChangeWarehouseActiveErrorMessage(error)}
        </p>
      )}
      <div className={styles.actions}>
        <Button variant="secondary" size="medium" onClick={onClose} disabled={isPending}>
          취소
        </Button>
        <Button
          variant={variant}
          size="medium"
          onClick={() => mutate({ code: warehouse.code, active, version: warehouse.version })}
          isLoading={isPending}
          disabled={isAlreadyChanged}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
