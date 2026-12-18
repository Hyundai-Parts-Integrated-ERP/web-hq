import { useQuery } from '@tanstack/react-query'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { getErrorCode, getErrorDetails } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles, Modal, ModalClose, ModalNote } from '@/shared/ui/modal'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../api/purchaseOrderQuery'
import { getPurchaseOrderErrorMessage } from '../model/errorMessage'
import { formatAmount } from '../model/format'
import { toPriceChangeLines, toResaveRequest } from '../model/priceChange'
import type { PurchaseOrder } from '../model/types'
import { useConfirmPurchaseOrder, useUpdatePurchaseOrder } from '../model/useSavePurchaseOrder'
import * as styles from './PurchaseOrderActionModal/PurchaseOrderActionModal.css'
import PriceChangedModal from './PriceChangedModal'

const CLOSE_ICON_SIZE_PX = 18

// 확정할 수 없는 이유 (버튼을 막고 요약 아래 문단으로 안내), 없으면 undefined
function getBlockedReason(order: PurchaseOrder) {
  if (order.status !== 'DRAFT') return '이미 확정되었거나 취소된 주문입니다.'
  // 서버는 도착 예정일 없이도 확정되지만, 공급사에 보내는 주문이라 화면에서 막음 (작성 화면과 같은 규칙)
  if (!order.expectedDate)
    return '도착 예정일이 없어 확정할 수 없습니다.\n수정 화면에서 도착 예정일을 넣어 주세요.'
  return undefined
}

type Props = {
  poNumber: string
  onClose: () => void
  onEdit: (poNumber: string) => void // 도착 예정일이 없을 때 수정 화면으로
}

// 목록의 행 메뉴, 상세 화면에서 확정: 목록에는 version이 없어서 상세를 받아 그 version으로 확정
// 작성 뒤 단가가 바뀌었으면(409 PRICE_CHANGED) "가격이 변동되었습니다" => 확인하면 다시 저장해 새 단가로 확정
export default function ConfirmPurchaseOrderModal({ poNumber, onClose, onEdit }: Props) {
  const { showToast } = useToast()
  const { data: order, isError: isLoadError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const { mutate, isPending: isConfirming, error, reset } = useConfirmPurchaseOrder()
  const resave = useUpdatePurchaseOrder()
  const isPending = isConfirming || resave.isPending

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

  // 단가 변동 확인 => 같은 내용으로 다시 저장(서버가 지금 단가로 저장)하고 새 version으로 확정
  const applyNewPrices = async (target: PurchaseOrder) => {
    try {
      const saved = await resave.mutateAsync(toResaveRequest(target))
      reset()
      handleConfirm(saved)
    } catch {
      // 다시 저장 실패는 resave.error로 모달에 안내
    }
  }

  // 단가가 바뀐 품목: 서버가 품목마다 알려 줌 => 수정 화면과 같은 "부품명 ₩이전 → ₩지금" 으로
  if (order && getErrorCode(error) === 'PRICE_CHANGED') {
    return (
      <PriceChangedModal
        changes={toPriceChangeLines(order, getErrorDetails(error))}
        isPending={isPending}
        error={resave.error ? getPurchaseOrderErrorMessage(resave.error) : undefined}
        onApply={() => applyNewPrices(order)}
        onClose={onClose}
      />
    )
  }

  const blockedReason = order && getBlockedReason(order)
  // 도착 예정일이 없으면 수정 화면에서 넣어야 풀림 => 확정 대신 수정 버튼
  const needsEdit = order?.status === 'DRAFT' && !order.expectedDate

  return (
    <Modal open onOpenChange={handleOpenChange} title="구매 주문 확정" className={styles.content}>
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

      {/* 주문 요약은 회색 상자, 안내는 그 아래 문단 (입고 처리, 주문 취소 모달과 같은 구성) */}
      {order && (
        <div className={styles.form}>
          <dl className={styles.summary}>
            <dt className={styles.summaryLabel}>구매 주문</dt>
            <dd className={styles.summaryValue}>{order.poNumber}</dd>
            <dt className={styles.summaryLabel}>공급사</dt>
            <dd className={styles.summaryValue}>{order.vendorName}</dd>
            <dt className={styles.summaryLabel}>품목</dt>
            <dd className={styles.summaryValue}>{order.lines.length}개</dd>
            <dt className={styles.summaryLabel}>총 금액</dt>
            <dd className={styles.summaryValue}>{formatAmount(order.totalAmount)}</dd>
            <dt className={styles.summaryLabel}>도착 예정일</dt>
            <dd className={styles.summaryValue}>
              {order.expectedDate ?? <span className={styles.missingValue}>없음</span>}
            </dd>
          </dl>
          {/* 확정할 수 없는 이유는 연한 코랄 상자로 따로 (평소 안내 문단과 구분) */}
          {blockedReason ? (
            <ModalNote tone="warning">{blockedReason}</ModalNote>
          ) : (
            <ModalNote>확정하면 수정할 수 없습니다.</ModalNote>
          )}
        </div>
      )}
      {!order && (
        <p className={styles.message}>
          {isLoadError ? '구매 주문을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {getPurchaseOrderErrorMessage(error)}
        </p>
      )}

      <div className={styles.actions}>
        {/* 닫기는 오른쪽 위 X로 => 버튼은 할 일 하나만 */}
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
