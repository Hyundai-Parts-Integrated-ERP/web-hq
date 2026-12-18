import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { LeaveConfirmModal, Modal } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { salesOrderDetailQueryOptions } from '../../api/salesOrderQuery'
import { rejectSchema, type RejectFormInput, type RejectFormValue } from '../../model/actionSchema'
import {
  REJECT_MEMO_MAX_LENGTH,
  REJECT_REASON_CODES,
  REJECT_REASON_LABEL,
  STATUS_LABEL,
} from '../../model/constants'
import { getSalesOrderErrorMessage } from '../../model/errorMessage'
import { useRejectSalesOrder } from '../../model/useSalesOrderActions'
import ModalCloseButton from './ModalCloseButton'
import * as styles from './SalesOrderActionModal.css'
import SalesOrderSummary from './SalesOrderSummary'

const REASON_OPTIONS = REJECT_REASON_CODES.map((code) => ({
  value: code,
  label: REJECT_REASON_LABEL[code],
}))

type Props = {
  soNumber: string
  onClose: () => void
}

// 발주 거절 (SO-02): 승인 대기만, 사유 필수 (기타면 메모 필수). 지점은 상세에서 사유를 봄
export default function RejectSalesOrderModal({ soNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(salesOrderDetailQueryOptions(soNumber))
  const { mutate, isPending, error } = useRejectSalesOrder()
  const { showToast } = useToast()
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)
  const reasonId = useId()

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<RejectFormInput, unknown, RejectFormValue>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reasonCode: undefined, memo: '' },
  })
  const isOther = useWatch({ control, name: 'reasonCode' }) === 'OTHER'

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const reject = handleSubmit((value) =>
    mutate(
      { soNumber, reasonCode: value.reasonCode, memo: value.memo || null },
      {
        onSuccess: (rejected) => {
          onClose()
          showToast({ title: '발주를 거절했습니다.', description: rejected.soNumber })
        },
      },
    ),
  )

  const isBlocked = !!order && order.status !== 'REQUESTED'
  const reasonError = errors.reasonCode?.message

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="발주 거절" className={styles.content}>
        <ModalCloseButton disabled={isPending} />

        {order ? (
          <form className={styles.form} onSubmit={reject} noValidate>
            <SalesOrderSummary order={order} />

            <fieldset className={styles.fields} disabled={isPending}>
              <Field label="거절 사유" htmlFor={reasonId} error={reasonError} isRequired>
                <Controller
                  name="reasonCode"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id={reasonId}
                      className={styles.reasonSelect}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={REASON_OPTIONS}
                      placeholder="사유 선택"
                      aria-invalid={!!reasonError}
                      aria-describedby={reasonError ? getFieldMessageId(reasonId) : undefined}
                    />
                  )}
                />
              </Field>
              <Textarea
                label="메모"
                required={isOther}
                placeholder={`${REJECT_MEMO_MAX_LENGTH}자 이내`}
                maxLength={REJECT_MEMO_MAX_LENGTH}
                error={errors.memo?.message}
                {...register('memo')}
              />
            </fieldset>

            {isBlocked && (
              <p role="alert" className={styles.error}>
                {STATUS_LABEL[order.status]} 발주는 거절할 수 없습니다.
              </p>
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
                거절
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
