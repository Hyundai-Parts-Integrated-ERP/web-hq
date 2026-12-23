import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { type ItemOption, PartPicker } from '@/features/pick-part'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import leftIcon from '@/shared/assets/icons/line/left.svg'
import { getErrorReasons } from '@/shared/api'
import { keepDigitsOnly, useIdempotencyKey } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { LeaveConfirmModal } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { TableHeaderCell } from '@/shared/ui/table'
import { Textarea } from '@/shared/ui/textarea'
import { useToast } from '@/shared/ui/toast'
import {
  MAX_LINE_COUNT,
  MAX_QUANTITY,
  NOTE_MAX_LENGTH,
  PRIORITY_LABEL,
} from '../../model/constants'
import { getMyOrderErrorMessage } from '../../model/errorMessage'
import { formatAmount } from '../../model/format'
import {
  EMPTY_LINE,
  myOrderSchema,
  toCreateRequest,
  type MyOrderFormValue,
  type MyOrderLineFormValue,
} from '../../model/myOrderSchema'
import { maxDesiredDate, today } from '../../model/period'
import { useCreateMyOrder } from '../../model/useMyOrderActions'
import { useBackToList } from '../MyOrderDetailPage/useBackToList'
import * as styles from './MyOrderFormPage.css'

const REMOVE_ICON_SIZE_PX = 16
const BACK_ICON_SIZE_PX = 24

const FIELD_ID = {
  desiredDate: 'so-desired-date',
  priority: 'so-priority',
} as const

const PRIORITY_OPTIONS = (['NORMAL', 'URGENT'] as const).map((value) => ({
  value,
  label: PRIORITY_LABEL[value],
}))

const DEFAULT_VALUES: MyOrderFormValue = {
  desiredDate: '',
  priority: 'NORMAL',
  note: '',
  lines: [EMPTY_LINE],
}

// 수량 칸에 숫자가 아닌 값이 있으면 금액은 0으로 셈 (오류는 요청할 때 표시)
const lineAmount = ({ quantity, unitPrice }: MyOrderLineFormValue) =>
  /^\d+$/.test(quantity) ? Number(quantity) * unitPrice : 0

// 발주 요청 작성 (SO-05): 지점이 본사에 부품을 요청 => 항상 승인 대기로 저장
// 출고 창고는 서버가 지점 담당 창고로 정함, 단가는 서버가 저장 시점의 부품 마스터 단가로 저장
// 품목이 많을 수 있어 모달이 아닌 전체 페이지 (구매 주문 작성과 같은 구성)
// 메모 높이를 내용에 맞춤: 한 줄 높이에서 시작해 여러 줄을 쓰거나 붙여 넣으면 늘어남 (구매 주문 작성과 같음)
function fitNoteHeight(element: HTMLTextAreaElement | null) {
  if (!element) return
  element.style.height = 'auto'
  const borderHeight = element.offsetHeight - element.clientHeight
  element.style.height = `${element.scrollHeight + borderHeight}px`
}

export default function NewMyOrderPage() {
  const backToList = useBackToList()
  const { showToast } = useToast()
  const { mutateAsync, isPending } = useCreateMyOrder()
  // 같은 내용을 다시 보내면 같은 키 => 응답을 못 받고 다시 눌러도 요청은 하나만 생김
  const getIdempotencyKey = useIdempotencyKey()

  const {
    control,
    register,
    handleSubmit,
    setValue,
    subscribe,
    formState: { errors, isDirty },
  } = useForm<MyOrderFormValue>({
    resolver: zodResolver(myOrderSchema),
    // 빈 칸은 요청을 누를 때 검사, 한 번 누른 뒤에는 입력할 때마다 다시 검사
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: DEFAULT_VALUES,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' })
  const lines = useWatch({ control, name: 'lines' })
  const totalAmount = lines.reduce((sum, line) => sum + lineAmount(line), 0)
  const pickedSkus = lines.map((line) => line.sku).filter(Boolean)

  const [saveError, setSaveError] = useState<unknown>(null)
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  // 입력을 바꾸면 이전 요청 오류를 지움 => 고친 뒤에도 지난 오류 문구가 남지 않게
  useEffect(() => {
    return subscribe({ formState: { values: true }, callback: () => setSaveError(null) })
  }, [subscribe])

  const submit = handleSubmit(async (value) => {
    setSaveError(null)
    const request = toCreateRequest(value)
    try {
      const created = await mutateAsync({ request, idempotencyKey: getIdempotencyKey(request) })
      backToList()
      showToast({ title: '발주를 요청했습니다.', description: created.soNumber })
    } catch (error) {
      setSaveError(error)
    }
  })

  // 작성 중이면 바로 나가지 않고 한 번 더 확인
  const handleLeave = () => {
    if (isDirty) setIsLeaveConfirmOpen(true)
    else backToList()
  }

  const pickPart = (index: number, item: ItemOption) => {
    const options = { shouldDirty: true, shouldValidate: !!errors.lines?.[index]?.sku }
    setValue(`lines.${index}.sku`, item.sku, options)
    setValue(`lines.${index}.itemName`, item.name, options)
    setValue(`lines.${index}.unit`, item.unit, options)
    setValue(`lines.${index}.unitPrice`, item.unitPrice, options)
  }

  const noteField = register('note')
  const isLineLimit = fields.length >= MAX_LINE_COUNT
  const saveReasons = saveError ? getErrorReasons(saveError) : []

  return (
    <form className={styles.page} onSubmit={submit} noValidate>
      {/* 제목 왼쪽 ← 로 목록 (상세 화면과 같은 제목 줄) */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleLeave}
            aria-label="목록으로"
          >
            <img src={leftIcon} alt="" width={BACK_ICON_SIZE_PX} height={BACK_ICON_SIZE_PX} />
          </button>
          <h1 className={styles.title}>발주 요청</h1>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>요청 정보</h2>
        {/* 요청 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
        <fieldset className={styles.fields} disabled={isPending}>
          <Controller
            control={control}
            name="desiredDate"
            render={({ field, fieldState }) => (
              <Field
                label="도착 희망일"
                htmlFor={FIELD_ID.desiredDate}
                error={fieldState.error?.message}
                isRequired
              >
                <DatePicker
                  id={FIELD_ID.desiredDate}
                  value={field.value}
                  onChange={field.onChange}
                  min={today()}
                  max={maxDesiredDate()}
                  placeholder="날짜 선택"
                  aria-label="도착 희망일"
                  aria-invalid={!!fieldState.error}
                  aria-describedby={getFieldMessageId(FIELD_ID.desiredDate)}
                  className={styles.control}
                />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="priority"
            render={({ field, fieldState }) => (
              <Field
                label="긴급도"
                htmlFor={FIELD_ID.priority}
                error={fieldState.error?.message}
                isRequired
              >
                <Select
                  id={FIELD_ID.priority}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={PRIORITY_OPTIONS}
                  disabled={isPending}
                  aria-invalid={!!fieldState.error}
                  aria-describedby={getFieldMessageId(FIELD_ID.priority)}
                  className={styles.control}
                />
              </Field>
            )}
          />
          <Textarea
            label="메모"
            placeholder={`${NOTE_MAX_LENGTH}자 이내`}
            maxLength={NOTE_MAX_LENGTH}
            error={errors.note?.message}
            rows={1}
            {...noteField}
            ref={(element) => {
              noteField.ref(element)
              fitNoteHeight(element)
            }}
            onChange={(event) => {
              void noteField.onChange(event)
              fitNoteHeight(event.target)
            }}
          />
        </fieldset>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            요청 품목
            <span className={styles.lineCount}>
              {fields.length} / {MAX_LINE_COUNT}줄
            </span>
          </h2>
          <button
            type="button"
            className={styles.addLineButton}
            onClick={() => append(EMPTY_LINE)}
            disabled={isPending || isLineLimit}
          >
            <span className={styles.addLineMark} aria-hidden>
              +
            </span>
            줄 추가
          </button>
        </div>

        {/* 공통 Table은 가로 스크롤 틀이 있어 부품 검색 목록이 잘림 => 품목 표는 틀 없이 */}
        <table className={styles.linesTable}>
          <thead>
            <tr>
              <TableHeaderCell>부품</TableHeaderCell>
              <TableHeaderCell>단위</TableHeaderCell>
              <TableHeaderCell>수량</TableHeaderCell>
              <TableHeaderCell>단가</TableHeaderCell>
              <TableHeaderCell>금액</TableHeaderCell>
              <TableHeaderCell aria-label="삭제" />
            </tr>
          </thead>
          <tbody>
            {fields.map((line, index) => {
              const current = lines[index] ?? EMPTY_LINE
              const lineErrors = errors.lines?.[index]
              const partErrorId = `so-line-${line.id}-part`
              const quantityErrorId = `so-line-${line.id}-quantity`
              const lineLabel = `${index + 1}번째 줄`
              return (
                <tr key={line.id}>
                  <td className={styles.lineCell}>
                    <PartPicker
                      value={current.sku ? { sku: current.sku, itemName: current.itemName } : null}
                      excludedSkus={pickedSkus.filter((sku) => sku !== current.sku)}
                      onPick={(item) => pickPart(index, item)}
                      disabled={isPending}
                      aria-label={`${lineLabel} 부품`}
                      aria-invalid={!!lineErrors?.sku}
                      aria-describedby={lineErrors?.sku ? partErrorId : undefined}
                    />
                    {lineErrors?.sku && (
                      <p id={partErrorId} className={styles.lineError}>
                        {lineErrors.sku.message}
                      </p>
                    )}
                  </td>
                  <td className={styles.lineCell}>
                    <span className={styles.unitValue}>{current.unit || '-'}</span>
                  </td>
                  <td className={`${styles.lineCell} ${styles.numberCell}`}>
                    <input
                      className={styles.quantityInput}
                      inputMode="numeric"
                      maxLength={String(MAX_QUANTITY).length}
                      placeholder="0"
                      disabled={isPending}
                      aria-label={`${lineLabel} 수량`}
                      aria-invalid={!!lineErrors?.quantity}
                      aria-describedby={lineErrors?.quantity ? quantityErrorId : undefined}
                      {...register(`lines.${index}.quantity`)}
                      onInput={keepDigitsOnly}
                    />
                    {lineErrors?.quantity && (
                      <p id={quantityErrorId} className={styles.lineError}>
                        {lineErrors.quantity.message}
                      </p>
                    )}
                  </td>
                  <td className={`${styles.lineCell} ${styles.numberCell}`}>
                    <span className={styles.readOnlyValue}>
                      {current.sku ? formatAmount(current.unitPrice) : '-'}
                    </span>
                  </td>
                  <td className={`${styles.lineCell} ${styles.numberCell}`}>
                    <span className={styles.readOnlyValue}>
                      {formatAmount(lineAmount(current))}
                    </span>
                  </td>
                  <td className={styles.lineCell}>
                    {/* 마지막 한 줄은 지우지 않음 => 품목이 없는 요청은 보낼 수 없음 */}
                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() => remove(index)}
                      disabled={isPending || fields.length === 1}
                      aria-label={`${lineLabel} 삭제`}
                    >
                      <img
                        src={closeIcon}
                        alt=""
                        width={REMOVE_ICON_SIZE_PX}
                        height={REMOVE_ICON_SIZE_PX}
                      />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {errors.lines?.root && <p className={styles.linesError}>{errors.lines.root.message}</p>}
        {errors.lines?.message && <p className={styles.linesError}>{errors.lines.message}</p>}

        <div className={styles.total}>
          <span className={styles.totalLabel}>총 금액 (부가세 별도)</span>
          <span className={styles.totalValue}>{formatAmount(totalAmount)}</span>
        </div>
      </section>

      <div className={styles.footer}>
        {!!saveError && (
          <div role="alert" className={styles.saveError}>
            {getMyOrderErrorMessage(saveError)}
            {saveReasons.length > 0 && (
              <ul className={styles.reasons}>
                {saveReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <Button type="submit" size="medium" isLoading={isPending}>
          발주 요청
        </Button>
      </div>

      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={backToList} />
      )}
    </form>
  )
}
