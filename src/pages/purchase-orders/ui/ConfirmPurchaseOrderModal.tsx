import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { getErrorCode, getErrorDetails } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles, Modal, ModalClose, ModalNote } from '@/shared/ui/modal'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../api/purchaseOrderQuery'
import { getPurchaseOrderErrorMessage, isConcurrentModification } from '../model/errorMessage'
import { formatAmount } from '../model/format'
import {
  findPriceChanges,
  formatPriceChange,
  toApprovedLines,
  toPriceChangeLines,
  toResaveRequest,
  type ErrorDetail,
} from '../model/priceChange'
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

  // PRICE_CHANGED를 받은 그 주문(사용자가 본 내용, version)과 서버가 알려 준 바뀐 품목
  // => 다시 받은 최신 상세로 바꿔 끼우지 않음 (검토하지 않은 내용을 확정하지 않게)
  const [reviewed, setReviewed] = useState<{
    order: PurchaseOrder
    details: ErrorDetail[]
  } | null>(null)
  // 다시 저장했더니 모달에서 본 단가와 또 달라진 경우 => 저장된 단가로 한 번 더 확인받음
  const [recheck, setRecheck] = useState<{ saved: PurchaseOrder; changes: string[] } | null>(null)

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
        onError: (confirmError) => {
          setRecheck(null)
          if (getErrorCode(confirmError) === 'PRICE_CHANGED')
            setReviewed({ order: target, details: getErrorDetails(confirmError) })
        },
      },
    )

  // 단가 변동 확인 => 같은 내용으로 다시 저장(서버가 지금 단가로 저장)
  // 저장된 단가가 모달에서 본 단가와 같을 때만 확정, 그 사이 또 바뀌었으면 저장된 단가로 다시 확인받음
  const applyNewPrices = async ({ order: target, details }: NonNullable<typeof reviewed>) => {
    const approvedLines = toApprovedLines(target, details)
    try {
      const saved = await resave.mutateAsync(toResaveRequest(target))
      reset()
      const isSameAsApproved =
        approvedLines !== undefined && findPriceChanges(approvedLines, saved.lines).length === 0
      if (isSameAsApproved) {
        handleConfirm(saved)
        return
      }
      setReviewed(null)
      setRecheck({
        saved,
        changes: findPriceChanges(target.lines, saved.lines).map(formatPriceChange),
      })
    } catch (saveError) {
      // 다른 사람이 먼저 고침 => 다시 시도하지 않고 확정 모달로 돌아가 최신 내용을 보여줌 (오류 문구는 아래)
      if (isConcurrentModification(saveError)) {
        reset()
        setReviewed(null)
      }
      // 그 밖의 실패는 resave.error로 가격 변동 모달에 안내
    }
  }

  // 다시 저장한 단가가 본 단가와 달라짐 => 저장된 단가로 한 번 더 확인 (확인하면 저장된 그대로 확정)
  if (recheck) {
    return (
      <PriceChangedModal
        changes={recheck.changes}
        isPending={isPending}
        error={error ? getPurchaseOrderErrorMessage(error) : undefined}
        onApply={() => handleConfirm(recheck.saved)}
        onClose={onClose}
      />
    )
  }

  // 단가가 바뀐 품목: 서버가 품목마다 알려 줌 => 수정 화면과 같은 "부품명 ₩이전 → ₩지금" 으로
  // 다시 저장 뒤 확정하는 동안에도 이 모달을 유지함 => 확정 모달이 잠깐 보였다 닫히지 않게
  if (reviewed && (getErrorCode(error) === 'PRICE_CHANGED' || isConfirming)) {
    return (
      <PriceChangedModal
        changes={toPriceChangeLines(reviewed.order, reviewed.details)}
        isPending={isPending}
        error={resave.error ? getPurchaseOrderErrorMessage(resave.error) : undefined}
        onApply={() => applyNewPrices(reviewed)}
        onClose={onClose}
      />
    )
  }

  // 다시 저장 중 다른 사람이 먼저 고친 경우도 확정 모달에 함께 안내
  const shownError = error ?? (isConcurrentModification(resave.error) ? resave.error : null)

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
      {shownError && (
        <p role="alert" className={styles.error}>
          {getPurchaseOrderErrorMessage(shownError)}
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
