import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { keepDigitsOnly } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { LeaveConfirmModal, Modal } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import { myOrderDetailQueryOptions } from '../../api/myOrderQuery'
import {
  createReceiveSchema,
  hasQuantityDifference,
  type ReceiveFormValue,
} from '../../model/actionSchema'
import {
  DISCREPANCY_REASON_CODES,
  DISCREPANCY_REASON_LABEL,
  MAX_QUANTITY,
  NOTE_MAX_LENGTH,
} from '../../model/constants'
import { getMyOrderErrorMessage } from '../../model/errorMessage'
import { formatCount } from '../../model/format'
import { today } from '../../model/period'
import type { SalesOrder } from '../../model/types'
import { useReceiveMyOrder } from '../../model/useMyOrderActions'
import ModalCloseButton from './ModalCloseButton'
import * as styles from './MyOrderActionModal.css'

const TITLE = '입고 확인'
const DATE_FIELD_ID = 'receive-my-order-date'
const REASON_FIELD_ID = 'receive-my-order-reason'

const REASON_OPTIONS = DISCREPANCY_REASON_CODES.map((code) => ({
  value: code,
  label: DISCREPANCY_REASON_LABEL[code],
}))

type Props = {
  soNumber: string
  onClose: () => void
}

// 도착 입고 확인 (SO-06): 도착 대기(승인) 발주가 지점에 도착하면 줄마다 받은 수량을 입력
// 확인하면 지점 재고가 받은 수량만큼 늘고 입고 완료 (되돌릴 수 없음, 이후 추가 입고 없음)
// 폼 검사 기준(승인일, 승인 수량)이 발주마다 달라서 상세를 받은 뒤에 폼을 그림
export default function ReceiveMyOrderModal({ soNumber, onClose }: Props) {
  const { data: order, isError } = useQuery(myOrderDetailQueryOptions(soNumber))

  if (!order) {
    return (
      <Modal
        open
        onOpenChange={(open) => !open && onClose()}
        title={TITLE}
        className={styles.content}
      >
        <ModalCloseButton disabled={false} />
        <p className={styles.message}>
          {isError ? '발주 요청을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Modal>
    )
  }

  // 발주마다 폼을 새로 만듦 => 모달을 연 채 다른 발주로 가도 이전 발주 입력값이 남지 않음
  return <ReceiveForm key={order.soNumber} order={order} onClose={onClose} />
}

function ReceiveForm({ order, onClose }: { order: SalesOrder; onClose: () => void }) {
  const { mutate, isPending, error } = useReceiveMyOrder()
  const { showToast } = useToast()
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)
  // 도착 대기는 승인일이 항상 있음 (없으면 요청일부터)
  const approvedAt = order.approvedAt ?? order.requestedAt

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ReceiveFormValue>({
    resolver: zodResolver(createReceiveSchema(approvedAt)),
    // 받은 수량은 승인 수량으로 채워 둠 => 다 받았으면 그대로 확인만 누르면 됨
    defaultValues: {
      receivedDate: today(),
      lines: order.lines.map((line) => ({
        lineNo: line.lineNo,
        approved: line.quantity,
        received: String(line.quantity),
      })),
      discrepancyReasonCode: '',
      memo: '',
    },
  })
  const lines = useWatch({ control, name: 'lines' })
  const reasonCode = useWatch({ control, name: 'discrepancyReasonCode' })
  const hasDifference = hasQuantityDifference(lines)

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  // 재고 반영 결과를 모르는 오류(503)는 같은 본문으로 다시 보내야 함 => 입력값을 그대로 두고 다시 누르게
  const receive = handleSubmit((value) => {
    const isDifferent = hasQuantityDifference(value.lines)
    mutate(
      {
        soNumber: order.soNumber,
        request: {
          receivedDate: value.receivedDate,
          // 모두 승인 수량대로 받았으면 사유를 보내지 않음
          discrepancyReasonCode: isDifferent ? value.discrepancyReasonCode || null : null,
          memo: value.memo || null,
          lines: value.lines.map((line) => ({
            lineNo: line.lineNo,
            receivedQuantity: Number(line.received),
          })),
        },
      },
      {
        onSuccess: (received) => {
          onClose()
          showToast({ title: '입고 확인했습니다.', description: received.soNumber })
        },
      },
    )
  })

  const isNotReceivable = order.status !== 'APPROVED'
  const lineError = errors.lines?.find?.((line) => line?.received)?.received?.message

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title={TITLE} className={styles.content}>
        <ModalCloseButton disabled={isPending} />

        <form className={styles.form} onSubmit={receive} noValidate>
          <dl className={styles.summary}>
            <dt className={styles.summaryLabel}>발주 요청</dt>
            <dd className={styles.summaryValue}>{order.soNumber}</dd>
            <dt className={styles.summaryLabel}>승인일</dt>
            <dd className={styles.summaryValue}>{approvedAt}</dd>
          </dl>

          {/* 줄마다 승인 수량 | 받은 수량 (품목이 많으면 표 안에서 스크롤) */}
          <div className={styles.stockTableWrap}>
            <table className={styles.stockTable}>
              <thead>
                <tr>
                  <th scope="col">부품</th>
                  <th scope="col">승인 수량</th>
                  <th scope="col">받은 수량</th>
                </tr>
              </thead>
              <tbody>
                {order.lines.map((line, index) => {
                  const current = lines[index]
                  const isDifferent = !!current && hasQuantityDifference([current])
                  return (
                    <tr key={line.lineNo}>
                      <td>
                        <span className={styles.lineName}>
                          {line.name}
                          <span className={styles.lineSku}>{line.sku}</span>
                        </span>
                      </td>
                      <td>
                        {formatCount(line.quantity)} {line.unit ?? ''}
                      </td>
                      <td>
                        <input
                          className={
                            isDifferent
                              ? `${styles.quantityInput} ${styles.differentQuantity}`
                              : styles.quantityInput
                          }
                          inputMode="numeric"
                          maxLength={String(MAX_QUANTITY).length}
                          disabled={isPending}
                          aria-label={`${line.name} 받은 수량`}
                          aria-invalid={!!errors.lines?.[index]?.received}
                          {...register(`lines.${index}.received`)}
                          onInput={keepDigitsOnly}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {lineError && (
            <p role="alert" className={styles.error}>
              {lineError}
            </p>
          )}

          {/* 처리 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
          <fieldset className={styles.fields} disabled={isPending}>
            <Controller
              name="receivedDate"
              control={control}
              render={({ field, fieldState }) => (
                <Field
                  label="도착일"
                  htmlFor={DATE_FIELD_ID}
                  error={fieldState.error?.message}
                  isRequired
                >
                  <DatePicker
                    id={DATE_FIELD_ID}
                    value={field.value}
                    onChange={field.onChange}
                    min={approvedAt}
                    max={today()}
                    aria-label="도착일"
                    aria-invalid={!!fieldState.error}
                    isAlwaysBelow
                  />
                </Field>
              )}
            />
            {/* 승인 수량과 다르게 받은 줄이 있을 때만 보임 (전량 받으면 고를 일이 없음) */}
            {/* 숨긴 뒤 남은 값은 보낼 때 null로 바꿈 */}
            {hasDifference && (
              <Controller
                name="discrepancyReasonCode"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="차이 사유"
                    htmlFor={REASON_FIELD_ID}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <Select
                      id={REASON_FIELD_ID}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={REASON_OPTIONS}
                      placeholder="사유 선택"
                      disabled={isPending}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={getFieldMessageId(REASON_FIELD_ID)}
                      className={styles.reasonSelect}
                    />
                  </Field>
                )}
              />
            )}
            <Textarea
              label="메모"
              required={hasDifference && reasonCode === 'OTHER'}
              placeholder={`${NOTE_MAX_LENGTH}자 이내`}
              maxLength={NOTE_MAX_LENGTH}
              error={errors.memo?.message}
              {...register('memo')}
            />
          </fieldset>

          {isNotReceivable && (
            <p role="alert" className={styles.error}>
              도착 대기 상태가 아니라 입고 확인을 할 수 없습니다.
            </p>
          )}
          {!!error && (
            <p role="alert" className={styles.error}>
              {getMyOrderErrorMessage(error)}
            </p>
          )}

          <div className={styles.actions}>
            <Button type="submit" size="medium" isLoading={isPending} disabled={isNotReceivable}>
              입고 확인
            </Button>
          </div>
        </form>
      </Modal>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
