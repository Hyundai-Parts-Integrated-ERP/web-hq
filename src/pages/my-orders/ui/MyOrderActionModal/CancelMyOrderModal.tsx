import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { LeaveConfirmModal, Modal, ModalNote } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { myOrderDetailQueryOptions } from '../../api/myOrderQuery'
import { cancelSchema, type CancelFormValue } from '../../model/actionSchema'
import { CANCEL_REASON_MAX_LENGTH, STATUS_LABEL } from '../../model/constants'
import { getCancelErrorMessage } from '../../model/errorMessage'
import { formatAmount, formatCount } from '../../model/format'
import { useCancelMyOrder } from '../../model/useMyOrderActions'
import ModalCloseButton from './ModalCloseButton'
import * as styles from './MyOrderActionModal.css'

type Props = {
  soNumber: string
  onClose: () => void
}

// 요청 취소 : 승인 대기만, 사유는 선택
// 지점장은 지점 요청 모두, 직원은 본인 요청만 (서버는 지금 본인 요청만 받음 => 403이면 안내)
export default function CancelMyOrderModal({ soNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(myOrderDetailQueryOptions(soNumber))
  const { mutate, isPending, error } = useCancelMyOrder()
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

  const cancel = handleSubmit((value) =>
    mutate(
      { soNumber, reason: value.reason || null },
      {
        onSuccess: (canceled) => {
          onClose()
          showToast({ title: '발주 요청을 취소했습니다.', description: canceled.soNumber })
        },
      },
    ),
  )

  const isBlocked = !!order && order.status !== 'REQUESTED'
  const totalQuantity = order?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="요청 취소" className={styles.content}>
        <ModalCloseButton disabled={isPending} />

        {order ? (
          <form className={styles.form} onSubmit={cancel} noValidate>
            {/* 무엇을 취소하는지 회색 요약 상자 */}
            <dl className={styles.summary}>
              <dt className={styles.summaryLabel}>발주 요청</dt>
              <dd className={styles.summaryValue}>{order.soNumber}</dd>
              <dt className={styles.summaryLabel}>품목</dt>
              <dd className={styles.summaryValue}>
                {order.lines.length}개 (총 {formatCount(totalQuantity)})
              </dd>
              <dt className={styles.summaryLabel}>총 금액</dt>
              <dd className={styles.summaryValue}>{formatAmount(order.totalAmount)}</dd>
            </dl>

            <fieldset className={styles.fields} disabled={isPending}>
              <Textarea
                label="취소 사유"
                placeholder={`${CANCEL_REASON_MAX_LENGTH}자 이내`}
                maxLength={CANCEL_REASON_MAX_LENGTH}
                error={errors.reason?.message}
                {...register('reason')}
              />
            </fieldset>

            {isBlocked && (
              <ModalNote tone="warning">
                {`${STATUS_LABEL[order.status]} 발주는 취소할 수 없습니다.`}
              </ModalNote>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {getCancelErrorMessage(error)}
              </p>
            )}

            <div className={styles.actions}>
              <Button
                type="submit"
                variant="dangerWeak"
                size="medium"
                isLoading={isPending}
                disabled={isBlocked}
              >
                요청 취소
              </Button>
            </div>
          </form>
        ) : (
          <p className={styles.message}>
            {isLoadError ? '발주 요청을 불러오지 못했습니다.' : '불러오는 중'}
          </p>
        )}
      </Modal>

      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
