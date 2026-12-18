import { useQuery } from '@tanstack/react-query'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { getErrorCode, getErrorReasons } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles as styles, Modal, ModalClose } from '@/shared/ui/modal'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../api/purchaseOrderQuery'
import { getPurchaseOrderErrorMessage } from '../model/errorMessage'
import { formatAmount } from '../model/format'
import type { PurchaseOrder } from '../model/types'
import { useConfirmPurchaseOrder } from '../model/useSavePurchaseOrder'

const CLOSE_ICON_SIZE_PX = 18

// 확정할 수 없는 이유 (버튼을 막고 본문 끝 줄로 안내), 없으면 undefined
function getBlockedReason(order: PurchaseOrder) {
  if (order.status !== 'DRAFT') return '이미 확정되었거나 취소된 주문입니다.'
  // 서버는 도착 예정일 없이도 확정되지만, 공급사에 보내는 주문이라 화면에서 막음 (작성 화면과 같은 규칙)
  if (!order.expectedDate)
    return '도착 예정일이 없어 확정할 수 없습니다.\n수정 화면에서 도착 예정일을 넣어 주세요.'
  return undefined
}

// 확인 모달 본문: 주문 요약 + 마지막 줄 (확정할 수 없으면 그 이유, 아니면 확정 뒤 안내)
const describe = (order: PurchaseOrder) =>
  `${order.poNumber} · ${order.vendorName}\n품목 ${order.lines.length}개, ${formatAmount(order.totalAmount)}\n${getBlockedReason(order) ?? '확정하면 수정할 수 없습니다.'}`

type Props = {
  poNumber: string
  onClose: () => void
  onEdit: (poNumber: string) => void // 단가가 바뀌었거나 도착 예정일이 없을 때 수정 화면으로
}

// 목록의 행 메뉴에서 확정: 목록에는 version이 없어서 상세를 받아 그 version으로 확정
export default function ConfirmPurchaseOrderModal({ poNumber, onClose, onEdit }: Props) {
  const { showToast } = useToast()
  const { data: order, isError: isLoadError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const { mutate, isPending, error } = useConfirmPurchaseOrder()

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    onClose()
  }

  const handleConfirm = (target: PurchaseOrder) =>
    mutate(
      { poNumber: target.poNumber, version: target.version },
      {
        onSuccess: (confirmed) => {
          onClose()
          showToast({ title: '구매 주문을 확정했습니다.', description: confirmed.poNumber })
        },
      },
    )

  const blockedReason = order && getBlockedReason(order)
  // 수정 화면에서 다시 저장해야 풀리는 경우 => 확정 대신 수정 버튼
  const needsEdit =
    getErrorCode(error) === 'PRICE_CHANGED' || (order?.status === 'DRAFT' && !order.expectedDate)

  return (
    <Modal
      open
      onOpenChange={handleOpenChange}
      title="구매 주문을 확정하시겠습니까?"
      description={order ? describe(order) : undefined}
      className={styles.content}
    >
      <ModalClose asChild>
        <button type="button" className={styles.closeButton} disabled={isPending} aria-label="닫기">
          <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
        </button>
      </ModalClose>

      {isLoadError && (
        <p role="alert" className={styles.error}>
          구매 주문을 불러오지 못했습니다.
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {getPurchaseOrderErrorMessage(error)}
          {/* 단가가 바뀐 품목: 서버가 품목마다 이전, 현재 단가를 알려 줌 */}
          {getErrorReasons(error).map((reason) => (
            <span key={reason}>
              <br />
              {reason}
            </span>
          ))}
        </p>
      )}

      <div className={styles.actions}>
        <Button variant="secondary" size="medium" onClick={onClose} disabled={isPending}>
          취소
        </Button>
        {needsEdit ? (
          <Button size="medium" onClick={() => onEdit(poNumber)}>
            수정하러 가기
          </Button>
        ) : (
          <Button
            size="medium"
            onClick={() => order && handleConfirm(order)}
            isLoading={isPending || (!order && !isLoadError)}
            disabled={!order || !!blockedReason}
          >
            확정
          </Button>
        )}
      </div>
    </Modal>
  )
}
