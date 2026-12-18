import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { confirmModalStyles, LeaveConfirmModal, Modal, ModalClose } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../../api/purchaseOrderQuery'
import { cancelSchema, type CancelFormValue } from '../../model/actionSchema'
import { CANCEL_REASON_MAX_LENGTH, STATUS_LABEL } from '../../model/constants'
import { getPurchaseOrderErrorMessage } from '../../model/errorMessage'
import { formatAmount } from '../../model/format'
import type { PurchaseOrder } from '../../model/types'
import { useCancelPurchaseOrder } from '../../model/useSavePurchaseOrder'
import * as styles from './PurchaseOrderActionModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 작성 중, 입고 대기만 취소 가능 (입고 완료는 재고가 반영돼 취소 불가)
const isCancelable = (order: PurchaseOrder) =>
  order.status === 'DRAFT' || order.status === 'CONFIRMED'

type Props = {
  poNumber: string
  onClose: () => void
}

// 주문 취소 (PO-03): ADMIN, HQ_MANAGER만 버튼이 보임. 사유 필수, 취소한 주문은 지워지지 않고 남음
export default function CancelPurchaseOrderModal({ poNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const { mutate, isPending, error } = useCancelPurchaseOrder()
  const { showToast } = useToast()
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CancelFormValue>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { reason: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const cancel = (target: PurchaseOrder) =>
    handleSubmit((value) =>
      mutate(
        { poNumber: target.poNumber, version: target.version, reason: value.reason },
        {
          onSuccess: (canceled) => {
            onClose()
            showToast({ title: '구매 주문을 취소했습니다.', description: canceled.poNumber })
          },
        },
      ),
    )

  const isBlocked = !!order && !isCancelable(order)

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="구매 주문 취소" className={styles.content}>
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

        {!order ? (
          <p className={styles.message}>
            {isLoadError ? '구매 주문을 불러오지 못했습니다.' : '불러오는 중'}
          </p>
        ) : (
          <form className={styles.form} onSubmit={cancel(order)} noValidate>
            <dl className={styles.summary}>
              <dt className={styles.summaryLabel}>구매 주문</dt>
              <dd className={styles.summaryValue}>
                {order.poNumber} · {order.vendorName}
              </dd>
              <dt className={styles.summaryLabel}>상태</dt>
              <dd className={styles.summaryValue}>{STATUS_LABEL[order.status]}</dd>
              <dt className={styles.summaryLabel}>품목</dt>
              <dd className={styles.summaryValue}>
                {order.lines.length}개, {formatAmount(order.totalAmount)}
              </dd>
            </dl>

            <fieldset className={styles.fields} disabled={isPending}>
              <Textarea
                label="취소 사유"
                required
                placeholder={`${CANCEL_REASON_MAX_LENGTH}자 이내`}
                maxLength={CANCEL_REASON_MAX_LENGTH}
                error={errors.reason?.message}
                {...register('reason')}
              />
            </fieldset>

            {isBlocked && (
              <p role="alert" className={styles.error}>
                {STATUS_LABEL[order.status]} 주문은 취소할 수 없습니다.
              </p>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {getPurchaseOrderErrorMessage(error)}
              </p>
            )}

            <div className={styles.actions}>
              <Button
                type="button"
                variant="secondary"
                size="medium"
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                닫기
              </Button>
              <Button
                type="submit"
                variant="dangerWeak"
                size="medium"
                isLoading={isPending}
                disabled={isBlocked}
              >
                주문 취소
              </Button>
            </div>
          </form>
        )}
      </Modal>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
