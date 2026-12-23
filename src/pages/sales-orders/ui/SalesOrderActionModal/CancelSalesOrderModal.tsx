import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { LeaveConfirmModal, Modal, ModalNote } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { salesOrderDetailQueryOptions } from '../../api/salesOrderQuery'
import { cancelSchema, type CancelFormValue } from '../../model/actionSchema'
import { CANCEL_REASON_MAX_LENGTH, STATUS_LABEL } from '../../model/constants'
import { getSalesOrderErrorMessage } from '../../model/errorMessage'
import { useCancelSalesOrder } from '../../model/useSalesOrderActions'
import ModalCloseButton from './ModalCloseButton'
import * as styles from './SalesOrderActionModal.css'
import SalesOrderSummary from './SalesOrderSummary'

type Props = {
  soNumber: string
  onClose: () => void
}

// 발주 취소: 본사 화면은 입고 대기(승인한 발주)만, 사유 필수. 예약한 출고 창고 재고가 풀림
// 승인 대기는 서버가 취소를 받지만 본사는 사유가 남는 거절로 끝냄 (DECISIONS)
export default function CancelSalesOrderModal({ soNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(salesOrderDetailQueryOptions(soNumber))
  const { mutate, isPending, error } = useCancelSalesOrder()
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
      { soNumber, reason: value.reason },
      {
        onSuccess: (canceled) => {
          onClose()
          showToast({ title: '발주를 취소했습니다.', description: canceled.soNumber })
        },
      },
    ),
  )

  const isBlocked = !!order && order.status !== 'APPROVED'

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="발주 취소" className={styles.content}>
        <ModalCloseButton disabled={isPending} />

        {order ? (
          <form className={styles.form} onSubmit={cancel} noValidate>
            <SalesOrderSummary order={order} />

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

            {isBlocked ? (
              <ModalNote tone="warning">{`${STATUS_LABEL[order.status]} 발주는 취소할 수 없습니다.`}</ModalNote>
            ) : (
              <ModalNote>취소하면 예약한 출고 창고 재고가 풀립니다.</ModalNote>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {getSalesOrderErrorMessage(error)}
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
                발주 취소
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
