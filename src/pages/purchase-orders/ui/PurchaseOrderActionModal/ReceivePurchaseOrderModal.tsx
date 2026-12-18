import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { getErrorCode } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Field } from '@/shared/ui/field'
import { confirmModalStyles, LeaveConfirmModal, Modal, ModalClose } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../../api/purchaseOrderQuery'
import { receiveSchema, type ReceiveFormValue } from '../../model/actionSchema'
import { MEMO_MAX_LENGTH } from '../../model/constants'
import { getPurchaseOrderErrorMessage } from '../../model/errorMessage'
import { formatCount } from '../../model/format'
import { today } from '../../model/period'
import type { PurchaseOrder } from '../../model/types'
import { useReceivePurchaseOrder } from '../../model/useSavePurchaseOrder'
import * as styles from './PurchaseOrderActionModal.css'

const CLOSE_ICON_SIZE_PX = 18
const DATE_FIELD_ID = 'receive-purchase-order-date'

// 비활성 창고는 입고 화면에서 고칠 수 없음 => 창고 관리에서 다시 켜야 한다고 안내
const RECEIVE_ERROR_MESSAGE: Record<string, string> = {
  INACTIVE_WAREHOUSE: '입고 창고가 비활성 상태라 입고할 수 없습니다. 창고 관리에서 확인해 주세요.',
}

type Props = {
  poNumber: string
  onClose: () => void
}

// 입고 처리 (PO-03): 입고 대기 주문의 남은 수량을 모두 입고 (부분 입고 없음)
// 입고하면 입고 창고 재고가 늘고 되돌릴 수 없음 => 잘못 입고했으면 재고 조정으로 바로잡음
export default function ReceivePurchaseOrderModal({ poNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const { mutate, isPending, error } = useReceivePurchaseOrder()
  const { showToast } = useToast()
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ReceiveFormValue>({
    resolver: zodResolver(receiveSchema),
    defaultValues: { receivedDate: today(), memo: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const receive = (target: PurchaseOrder) =>
    handleSubmit((value) =>
      mutate(
        {
          poNumber: target.poNumber,
          version: target.version,
          receivedDate: value.receivedDate,
          memo: value.memo || undefined,
          // 모든 줄을 남은 수량 그대로 (서버가 전량 입고만 받음)
          lines: target.lines.map((line) => ({
            lineNo: line.lineNo,
            quantity: line.quantity - line.receivedQuantity,
          })),
        },
        {
          onSuccess: (received) => {
            onClose()
            showToast({
              title: '입고 처리했습니다.',
              description: `${received.poNumber} ${received.warehouseName}`,
            })
          },
        },
      ),
    )

  const errorMessage = error
    ? (RECEIVE_ERROR_MESSAGE[getErrorCode(error)] ?? getPurchaseOrderErrorMessage(error))
    : undefined
  const isNotReceivable = !!order && order.status !== 'CONFIRMED'

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="입고 처리" className={styles.content}>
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
          <form className={styles.form} onSubmit={receive(order)} noValidate>
            <dl className={styles.summary}>
              <dt className={styles.summaryLabel}>구매 주문</dt>
              <dd className={styles.summaryValue}>{order.poNumber}</dd>
              <dt className={styles.summaryLabel}>공급사</dt>
              <dd className={styles.summaryValue}>{order.vendorName}</dd>
              <dt className={styles.summaryLabel}>입고 창고</dt>
              <dd className={styles.summaryValue}>{order.warehouseName}</dd>
            </dl>

            {/* 입고할 품목: 남은 수량 그대로 (읽기 전용) => 위 요약과 같은 회색 상자 */}
            <div className={styles.linesBox}>
              <div className={styles.linesHeader}>
                <span>부품</span>
                <span>입고 수량</span>
              </div>
              <ul className={styles.lines}>
                {order.lines.map((line) => (
                  <li key={line.lineNo} className={styles.line}>
                    <span className={styles.lineName}>
                      {line.itemName}
                      <span className={styles.lineSku}>{line.sku}</span>
                    </span>
                    <span className={styles.lineQuantity}>
                      {formatCount(line.quantity - line.receivedQuantity)} {line.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 처리 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
            <fieldset className={styles.fields} disabled={isPending}>
              <Controller
                name="receivedDate"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="입고 일자"
                    htmlFor={DATE_FIELD_ID}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <DatePicker
                      id={DATE_FIELD_ID}
                      value={field.value}
                      onChange={field.onChange}
                      max={today()}
                      aria-label="입고 일자"
                      aria-invalid={!!fieldState.error}
                      isAlwaysBelow
                    />
                  </Field>
                )}
              />
              <Textarea
                label="메모"
                placeholder={`${MEMO_MAX_LENGTH}자 이내`}
                maxLength={MEMO_MAX_LENGTH}
                error={errors.memo?.message}
                {...register('memo')}
              />
            </fieldset>

            {isNotReceivable && (
              <p role="alert" className={styles.error}>
                입고 대기 상태가 아니라 입고할 수 없습니다.
              </p>
            )}
            {errorMessage && (
              <p role="alert" className={styles.error}>
                {errorMessage}
              </p>
            )}

            <div className={styles.actions}>
              {/* 닫기는 오른쪽 위 X로 => 버튼은 할 일 하나만 (확정 모달과 같음) */}
              <Button type="submit" size="medium" isLoading={isPending} disabled={isNotReceivable}>
                입고 처리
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
