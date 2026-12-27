import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { keepDigitsOnly } from '@/shared/lib'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import leftIcon from '@/shared/assets/icons/line/left.svg'
import { warehousesQueryOptions } from '@/entities/warehouse'
import { type ItemOption, PartPicker } from '@/features/pick-part'
import { getErrorReasons } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { LeaveConfirmModal } from '@/shared/ui/modal'
import { Select, type SelectOption } from '@/shared/ui/select'
import { TableHeaderCell } from '@/shared/ui/table'
import { Textarea } from '@/shared/ui/textarea'
import { vendorOptionsQueryOptions } from '../../api/purchaseOrderQuery'
import { MAX_LINE_COUNT, MAX_QUANTITY, MEMO_MAX_LENGTH } from '../../model/constants'
import { getPurchaseOrderErrorField, getPurchaseOrderErrorMessage } from '../../model/errorMessage'
import { formatAmount } from '../../model/format'
import { today } from '../../model/period'
import {
  EMPTY_LINE,
  purchaseOrderSchema,
  type PurchaseOrderFormValue,
  type PurchaseOrderLineFormValue,
} from '../../model/purchaseOrderSchema'
import * as styles from './PurchaseOrderForm.css'

const REMOVE_ICON_SIZE_PX = 16
const BACK_ICON_SIZE_PX = 24

const FIELD_ID = {
  vendor: 'po-vendor',
  warehouse: 'po-warehouse',
  expectedDate: 'po-expected-date',
} as const

// 수량 칸에 숫자가 아닌 값이 있으면 금액은 0으로 셈 (오류는 저장할 때 표시)
const lineAmount = ({ quantity, unitPrice }: PurchaseOrderLineFormValue) =>
  /^\d+$/.test(quantity) ? Number(quantity) * unitPrice : 0

// 메모 칸 높이를 내용에 맞춤 (테두리 두께까지 더해야 스크롤 막대가 안 생김)
function fitMemoHeight(element: HTMLTextAreaElement | null) {
  if (!element) return
  element.style.height = 'auto'
  const borderHeight = element.offsetHeight - element.clientHeight
  element.style.height = `${element.scrollHeight + borderHeight}px`
}

type SelectFallback = { code: string; name: string }

type Props = {
  title: string
  defaultValues: PurchaseOrderFormValue
  // 수정 화면: 지금은 고를 수 없게 된(거래 중단, 비활성) 공급사, 창고도 이름은 보이게
  fallbackVendor?: SelectFallback
  fallbackWarehouse?: SelectFallback
  isSaving: boolean
  // 저장: 실패하면 reject => 칸 오류 또는 버튼 위 오류로 보여줌
  // isDirty: 처음 값에서 고친 칸이 있는지 (수정 화면은 고친 게 없으면 저장 없이 바로 확정)
  onSave: (value: PurchaseOrderFormValue, confirm: boolean, isDirty: boolean) => Promise<unknown>
  onLeave: () => void // 목록으로
  notice?: ReactNode // 버튼 위 안내 (다른 사람이 먼저 수정함 등)
  isSaveBlocked?: boolean // 최신 정보를 불러오기 전까지 저장 막음
}

// 구매 주문 작성, 수정 공통 폼 (PO-02: 품목이 많아 모달이 아닌 전체 페이지)
// 단가는 입력하지 않음 => 서버가 저장 시점의 부품 마스터 단가로 저장함
export default function PurchaseOrderForm({
  title,
  defaultValues,
  fallbackVendor,
  fallbackWarehouse,
  isSaving,
  onSave,
  onLeave,
  notice,
  isSaveBlocked = false,
}: Props) {
  const form = useForm<PurchaseOrderFormValue>({
    resolver: zodResolver(purchaseOrderSchema),
    // 빈 칸은 저장을 누를 때 검사, 한 번 누른 뒤에는 입력할 때마다 다시 검사
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues,
  })
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' })
  const lines = useWatch({ control, name: 'lines' })
  const totalAmount = lines.reduce((sum, line) => sum + lineAmount(line), 0)
  const pickedSkus = lines.map((line) => line.sku).filter(Boolean)

  const vendorQuery = useQuery(vendorOptionsQueryOptions(true))
  // 입고 창고: 활성 권역 창고만 (서버: 본사 창고만 지정 가능)
  const warehouseQuery = useQuery(warehousesQueryOptions({ type: 'HQ', active: true }))
  const vendors = vendorQuery.data ?? []
  const warehouses = warehouseQuery.data ?? []
  // 목록을 못 받으면 빈 선택지 대신 안내 + 다시 불러오기
  const isOptionsError = vendorQuery.isError || warehouseQuery.isError
  const retryOptions = () => {
    if (vendorQuery.isError) void vendorQuery.refetch()
    if (warehouseQuery.isError) void warehouseQuery.refetch()
  }
  // 고를 수 없게 된 기존 값: 이름은 보이되 막아 둠 => 다른 값을 고른 뒤 다시 고를 수 없게
  const toOptions = (items: SelectFallback[], fallback?: SelectFallback) => {
    const options: SelectOption[] = items.map((item) => ({ value: item.code, label: item.name }))
    if (fallback && !items.some((item) => item.code === fallback.code)) {
      options.unshift({
        value: fallback.code,
        label: `${fallback.name} (선택 불가)`,
        disabled: true,
      })
    }
    return options
  }

  const [saveError, setSaveError] = useState<unknown>(null)
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const save = (confirm: boolean) =>
    handleSubmit(async (value) => {
      // 확정은 공급사에 보내는 주문 => 도착 예정일이 있어야 함 (임시저장은 비워도 됨)
      if (confirm && !value.expectedDate) {
        setError(
          'expectedDate',
          { message: '확정하려면 도착 예정일을 골라 주세요.' },
          { shouldFocus: true },
        )
        return
      }
      setSaveError(null)
      try {
        await onSave(value, confirm, isDirty)
      } catch (error) {
        const field = getPurchaseOrderErrorField(error)
        if (field) {
          setError(field, { message: getPurchaseOrderErrorMessage(error) }, { shouldFocus: true })
          return
        }
        setSaveError(error)
      }
    })

  // 작성 중이면 바로 나가지 않고 한 번 더 확인
  const handleLeave = () => {
    if (isDirty) setIsLeaveConfirmOpen(true)
    else onLeave()
  }

  const pickPart = (index: number, item: ItemOption) => {
    const options = { shouldDirty: true, shouldValidate: !!errors.lines?.[index]?.sku }
    setValue(`lines.${index}.sku`, item.sku, options)
    setValue(`lines.${index}.itemName`, item.name, options)
    setValue(`lines.${index}.unit`, item.unit, options)
    setValue(`lines.${index}.unitPrice`, item.unitPrice, options)
  }

  const isLineLimit = fields.length >= MAX_LINE_COUNT

  // 메모: 처음에는 다른 입력 칸과 같은 한 줄 높이, 줄이 늘면 칸도 따라 늘어남
  const memoField = register('memo')

  return (
    <form className={styles.page} onSubmit={save(false)} noValidate>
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
          <h1 className={styles.title}>{title}</h1>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>주문 정보</h2>
        {/* 저장 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
        <fieldset className={styles.fields} disabled={isSaving}>
          <Controller
            control={control}
            name="vendorCode"
            render={({ field, fieldState }) => (
              <Field
                label="공급사"
                htmlFor={FIELD_ID.vendor}
                error={fieldState.error?.message}
                isRequired
              >
                <Select
                  id={FIELD_ID.vendor}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={toOptions(vendors, fallbackVendor)}
                  placeholder="공급사 선택"
                  disabled={isSaving}
                  aria-invalid={!!fieldState.error}
                  aria-describedby={getFieldMessageId(FIELD_ID.vendor)}
                  className={styles.control}
                />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="warehouseCode"
            render={({ field, fieldState }) => (
              <Field
                label="입고 창고"
                htmlFor={FIELD_ID.warehouse}
                error={fieldState.error?.message}
                isRequired
              >
                <Select
                  id={FIELD_ID.warehouse}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={toOptions(warehouses, fallbackWarehouse)}
                  placeholder="권역 창고 선택"
                  disabled={isSaving}
                  aria-invalid={!!fieldState.error}
                  aria-describedby={getFieldMessageId(FIELD_ID.warehouse)}
                  className={styles.control}
                />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="expectedDate"
            render={({ field, fieldState }) => (
              <Field
                label="도착 예정일"
                htmlFor={FIELD_ID.expectedDate}
                error={fieldState.error?.message}
              >
                <DatePicker
                  id={FIELD_ID.expectedDate}
                  value={field.value}
                  onChange={field.onChange}
                  min={today()}
                  placeholder="날짜 선택"
                  aria-label="도착 예정일"
                  aria-invalid={!!fieldState.error}
                  className={styles.control}
                />
              </Field>
            )}
          />
          <Textarea
            label="메모"
            maxLength={MEMO_MAX_LENGTH}
            error={errors.memo?.message}
            rows={1}
            {...memoField}
            ref={(element) => {
              memoField.ref(element)
              fitMemoHeight(element)
            }}
            onChange={(event) => {
              void memoField.onChange(event)
              fitMemoHeight(event.target)
            }}
          />
        </fieldset>
        {isOptionsError && (
          <p role="alert" className={styles.linesError}>
            공급사, 창고 목록을 불러오지 못했습니다.{' '}
            <button type="button" className={styles.retryButton} onClick={retryOptions}>
              다시 불러오기
            </button>
          </p>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            주문 품목
            <span className={styles.lineCount}>
              {fields.length} / {MAX_LINE_COUNT}줄
            </span>
          </h2>
          {/* 버튼 모양 없이 + 표시와 글자만 (목록으로 링크와 같은 가벼운 동작) */}
          <button
            type="button"
            className={styles.addLineButton}
            onClick={() => append(EMPTY_LINE)}
            disabled={isSaving || isLineLimit}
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
              {/* 삭제 버튼 칸: 제목 글자 없이 화면 읽기 프로그램에만 */}
              <TableHeaderCell aria-label="삭제" />
            </tr>
          </thead>
          <tbody>
            {fields.map((line, index) => {
              const current = lines[index] ?? EMPTY_LINE
              const lineErrors = errors.lines?.[index]
              const partErrorId = `po-line-${line.id}-part`
              const quantityErrorId = `po-line-${line.id}-quantity`
              const lineLabel = `${index + 1}번째 줄`
              return (
                <tr key={line.id}>
                  <td className={styles.lineCell}>
                    <PartPicker
                      value={current.sku ? { sku: current.sku, itemName: current.itemName } : null}
                      excludedSkus={pickedSkus.filter((sku) => sku !== current.sku)}
                      onPick={(item) => pickPart(index, item)}
                      disabled={isSaving}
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
                      disabled={isSaving}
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
                    {/* 마지막 한 줄은 지우지 않음 => 품목이 없는 주문은 저장할 수 없음 */}
                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() => remove(index)}
                      disabled={isSaving || fields.length === 1}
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
        {notice}
        {!notice && !!saveError && (
          <div role="alert" className={styles.saveError}>
            {getPurchaseOrderErrorMessage(saveError)}
            {getErrorReasons(saveError).length > 0 && (
              <ul className={styles.reasons}>
                {getErrorReasons(saveError).map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <Button
          type="submit"
          variant="outline"
          size="medium"
          isLoading={isSaving}
          disabled={isSaveBlocked}
        >
          임시저장
        </Button>
        <Button
          type="button"
          size="medium"
          onClick={save(true)}
          isLoading={isSaving}
          disabled={isSaveBlocked}
        >
          확정
        </Button>
      </div>

      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onLeave} />
      )}
    </form>
  )
}
