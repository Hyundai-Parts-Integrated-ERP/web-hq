import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { warehousesQueryOptions } from '@/entities/warehouse'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { confirmModalStyles, LeaveConfirmModal, Modal, ModalClose } from '@/shared/ui/modal'
import { RadioGroup } from '@/shared/ui/radio'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { stockQueryOptions } from '../../api/inventoryQuery'
import type { AdjustStockRequest } from '../../api/adjustStock'
import {
  adjustSchema,
  getExpectedQuantity,
  toQuantity,
  toQuantityText,
  type AdjustFormValue,
} from '../../model/adjustSchema'
import {
  ADJUSTMENT_TYPE_LABEL,
  getDefaultReason,
  getReasonOptions,
  MEMO_MAX_LENGTH,
  OTHER_REASON,
} from '../../model/constants'
import { getAdjustErrorMessage } from '../../model/errorMessage'
import { formatChange, formatQuantity } from '../../model/format'
import type { AdjustmentType, Stock } from '../../model/types'
import { useAdjustStock } from '../../model/useAdjustStock'
import { isResultUnknown } from '@/shared/api'
import { useIdempotencyKey } from '@/shared/lib'
import ItemPicker, { type PickedItem } from './ItemPicker'
import * as styles from './AdjustStockModal.css'

const CLOSE_ICON_SIZE_PX = 18

const TYPE_LABEL_ID = 'adjust-stock-type-label'

const FIELD_ID = {
  warehouse: 'adjust-stock-warehouse',
  reason: 'adjust-stock-reason',
} as const

const TYPE_OPTIONS = (['INCREASE', 'DECREASE', 'PHYSICAL_COUNT'] as const).map((type) => ({
  value: type,
  label: ADJUSTMENT_TYPE_LABEL[type],
}))

// 기획: 유형을 바꾸면 수량 칸 이름이 바뀜 (증감은 변동량, 실사는 최종 수량)
const QUANTITY_LABEL: Record<AdjustmentType, string> = {
  INCREASE: '조정 수량',
  DECREASE: '조정 수량',
  PHYSICAL_COUNT: '최종 수량',
}

// 상단 버튼은 빈 모달, 상세 서랍에서 열면 부품(과 창고)을 미리 채움 (기획 IV-02)
// 재고 현황에서 한 줄을 체크하고 열면 그 부품, 창고로 고정 (QA 의견, 바꿀 수 없음)
export type AdjustTarget = {
  item?: PickedItem
  warehouseCode?: string
  warehouseName?: string // 고정해서 보여 줄 창고 이름
  isFixed?: boolean
}

type Props = {
  target: AdjustTarget
  onClose: () => void
}

// 저장 전에 막을 수량 문제 (기획: 음수 재고는 인라인 경고 + 저장 차단, 서버도 409로 막음)
function getQuantityProblem(type: AdjustmentType, current: number, expected: number) {
  if (expected < 0) return '조정 후 재고가 0보다 작아집니다.'
  if (type === 'PHYSICAL_COUNT' && expected === current) {
    return '현재 재고와 같습니다. 바뀌는 수량이 없으면 저장할 수 없습니다.'
  }
  return undefined
}

// 수량 칸 아래 한 줄: 입력하면 조정 후 재고와 변동량 (기획 IV-02 "조정 후 예상 재고")
function getQuantityHint(current: number | undefined, expected: number | undefined, unit: string) {
  if (current === undefined || expected === undefined) return undefined
  return `조정 후 ${formatQuantity(expected)} ${unit} (${formatChange(expected - current)})`.trim()
}

// 사용자가 넣은 값이 같은지 (version은 재고를 다시 받으면 바뀌므로 비교하지 않음)
const isSameInput = (a: AdjustStockRequest, b: AdjustStockRequest) =>
  JSON.stringify({ ...a, expectedVersion: 0 }) === JSON.stringify({ ...b, expectedVersion: 0 })

// 재고 조정 모달 (기획 IV-02): ADMIN, HQ_MANAGER만 열 수 있음
// 저장하면 바로 반영되고 재고 변동 이력에 남음 => 닫으면 입력값이 사라짐
export default function AdjustStockModal({ target, onClose }: Props) {
  const { mutate, isPending, error, reset: resetSave } = useAdjustStock(onClose)
  const getIdempotencyKey = useIdempotencyKey()
  // 결과를 모르는 저장: 응답은 못 받았지만 서버에는 반영됐을 수 있음
  // 그사이 재고를 다시 받으면 version이 달라져 새 요청이 됨 => 입력이 같으면 처음 요청을 그대로 다시 보내 두 번 반영되지 않게
  const [unknownRequest, setUnknownRequest] = useState<AdjustStockRequest | null>(null)
  const [item, setItem] = useState<PickedItem | null>(target.item ?? null)

  const form = useForm<AdjustFormValue>({
    resolver: zodResolver(adjustSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      sku: target.item?.sku ?? '',
      warehouseCode: target.warehouseCode ?? '',
      adjustmentType: 'INCREASE',
      quantity: '',
      reasonCode: getDefaultReason('INCREASE'),
      memo: '',
    },
  })
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isDirty, isSubmitted },
  } = form
  const [sku, warehouseCode, adjustmentType, quantityText, reasonCode] = useWatch({
    control,
    name: ['sku', 'warehouseCode', 'adjustmentType', 'quantity', 'reasonCode'],
  })

  // 조정할 수 있는 창고: 활성 창고만 (비활성 창고는 서버가 막음)
  const { data: warehouses = [] } = useQuery(warehousesQueryOptions({ active: true }))
  const warehouseOptions = warehouses.map((warehouse) => ({
    value: warehouse.code,
    label: `${warehouse.name} (${warehouse.code})`,
  }))

  // 기획: 부품, 창고를 고르면 현재 재고를 불러옴 (재고가 없으면 서버가 0으로 줌 => 신규 추가)
  const {
    data: stock,
    isFetching: isStockFetching,
    isError: isStockError,
  } = useQuery({
    ...stockQueryOptions(sku, warehouseCode),
    enabled: !!sku && !!warehouseCode,
  })

  const quantity = quantityText ? toQuantity(quantityText) : undefined
  const expected =
    stock && quantity !== undefined
      ? getExpectedQuantity(adjustmentType, stock.currentQuantity, quantity)
      : undefined
  const quantityProblem =
    stock && expected !== undefined
      ? getQuantityProblem(adjustmentType, stock.currentQuantity, expected)
      : undefined

  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)
  // 미리 채운 값은 처음 값이라 isDirty에 들어가지 않음 => 부품을 바꾼 경우도 함께 봄
  const isChanged = isDirty || item?.sku !== target.item?.sku

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isChanged) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const handleItemChange = (picked: PickedItem | null) => {
    setItem(picked)
    setValue('sku', picked?.sku ?? '', { shouldDirty: true, shouldValidate: isSubmitted })
    resetSave()
  }

  // 유형을 바꾸면 사유를 그 유형의 고정 사유로, 고를 수 있는 유형(감소)은 비움 => 다른 유형의 사유가 그대로 남지 않게
  const handleTypeChange = (type: AdjustmentType) => {
    setValue('adjustmentType', type, { shouldDirty: true, shouldValidate: isSubmitted })
    setValue('reasonCode', getDefaultReason(type), {
      shouldDirty: true,
      shouldValidate: isSubmitted,
    })
  }

  const reasonOptions = getReasonOptions(adjustmentType)
  const isReasonFixed = reasonOptions.length === 1

  const handleSave = handleSubmit((value) => {
    if (!stock || quantityProblem) return
    const request: AdjustStockRequest = {
      sku: value.sku,
      warehouseCode: value.warehouseCode,
      adjustmentType: value.adjustmentType,
      quantity: toQuantity(value.quantity),
      reasonCode: value.reasonCode,
      memo: value.memo || undefined,
      // 조회한 재고의 version => 그 사이 다른 사람이 바꿨으면 서버가 409로 막음
      expectedVersion: stock.version,
    }
    const sending =
      unknownRequest && isSameInput(unknownRequest, request) ? unknownRequest : request
    // 같은 내용이면 같은 키 => 응답을 못 받고 다시 눌러도 한 번만 반영
    mutate(
      { idempotencyKey: getIdempotencyKey(sending), request: sending },
      {
        onError: (saveError) => setUnknownRequest(isResultUnknown(saveError) ? sending : null),
      },
    )
  })

  const unit = item?.unit ?? stock?.unit ?? ''

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="재고 조정" className={styles.content}>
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

        <form className={styles.form} onSubmit={handleSave} noValidate>
          {/* 저장 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
          <fieldset className={styles.fields} disabled={isPending}>
            {target.isFixed ? (
              <dl className={styles.fixedInfo}>
                <dt className={styles.fixedLabel}>부품</dt>
                <dd className={styles.fixedValue}>
                  {item?.name} ({item?.sku})
                </dd>
                <dt className={styles.fixedLabel}>창고</dt>
                <dd className={styles.fixedValue}>
                  {target.warehouseName} ({target.warehouseCode})
                </dd>
              </dl>
            ) : (
              <div className={styles.row}>
                <ItemPicker
                  value={item}
                  onChange={handleItemChange}
                  error={errors.sku?.message}
                  disabled={isPending}
                />
                <Controller
                  name="warehouseCode"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field
                      label="창고"
                      htmlFor={FIELD_ID.warehouse}
                      error={fieldState.error?.message}
                      isRequired
                    >
                      <Select
                        id={FIELD_ID.warehouse}
                        value={field.value}
                        onValueChange={(code) => {
                          field.onChange(code)
                          resetSave()
                        }}
                        options={warehouseOptions}
                        placeholder="창고 선택"
                        required
                        disabled={isPending}
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? getFieldMessageId(FIELD_ID.warehouse) : undefined
                        }
                        className={styles.select}
                      />
                    </Field>
                  )}
                />
              </div>
            )}

            {/* 부품, 창고를 모두 고른 뒤에만 현재 재고 줄을 보여 줌 */}
            {!!sku && !!warehouseCode && (
              <CurrentStock
                stock={stock}
                unit={unit}
                isFetching={isStockFetching}
                isError={isStockError}
              />
            )}

            {/* 라디오 묶음은 label로 연결할 수 없어 묶음 이름(aria-labelledby)으로 연결 */}
            <div className={styles.picker}>
              <span id={TYPE_LABEL_ID} className={styles.pickerLabel}>
                조정 유형
                <span className={styles.required} aria-hidden>
                  *
                </span>
              </span>
              <RadioGroup
                className={styles.radioRow}
                value={adjustmentType}
                onValueChange={(type) => handleTypeChange(type as AdjustmentType)}
                options={TYPE_OPTIONS}
                aria-labelledby={TYPE_LABEL_ID}
                disabled={isPending}
              />
            </div>

            <div className={styles.row}>
              <Input
                label={QUANTITY_LABEL[adjustmentType]}
                required
                placeholder="0"
                suffix={unit || undefined}
                inputMode="numeric"
                autoComplete="off"
                hint={getQuantityHint(stock?.currentQuantity, expected, unit)}
                // 음수 재고, 변동 없음도 수량 칸 아래에 바로 (저장 버튼은 꺼짐)
                error={errors.quantity?.message ?? quantityProblem}
                {...register('quantity', {
                  // 입력하는 즉시 "1200" => "1,200"
                  onChange: (event) => {
                    event.target.value = toQuantityText(event.target.value)
                  },
                })}
              />
              <Controller
                name="reasonCode"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="사유"
                    htmlFor={FIELD_ID.reason}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <Select
                      id={FIELD_ID.reason}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={reasonOptions}
                      placeholder="사유 선택"
                      required
                      // 사유가 하나뿐인 유형(증가, 실사 보정)은 고정
                      disabled={isPending || isReasonFixed}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? getFieldMessageId(FIELD_ID.reason) : undefined
                      }
                      className={styles.select}
                    />
                  </Field>
                )}
              />
            </div>

            <Textarea
              label="메모"
              // 기획: 사유가 기타면 메모 필수
              required={reasonCode === OTHER_REASON}
              placeholder={`조정 근거 (사유가 기타면 필수, ${MEMO_MAX_LENGTH}자 이내)`}
              maxLength={MEMO_MAX_LENGTH}
              error={errors.memo?.message}
              {...register('memo')}
            />
          </fieldset>

          {error && (
            <p role="alert" className={confirmModalStyles.error}>
              {getAdjustErrorMessage(error)}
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
              취소
            </Button>
            {/* 현재 재고를 받기 전, 음수 재고, 변동 없음이면 저장할 수 없음 */}
            <Button
              type="submit"
              size="medium"
              isLoading={isPending}
              disabled={!!quantityProblem || (!!sku && !!warehouseCode && !stock)}
            >
              조정 저장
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

type CurrentStockProps = {
  stock: Stock | undefined
  unit: string
  isFetching: boolean
  isError: boolean
}

// "현재 재고 | 값" (기획: 재고가 없는 조합은 0으로 보이고 신규 추가로 처리)
function CurrentStock({ stock, unit, isFetching, isError }: CurrentStockProps) {
  const value = (() => {
    if (isError) return '현재 재고를 불러오지 못했습니다.'
    if (!stock) return isFetching ? '불러오는 중' : '-'
    return `${formatQuantity(stock.currentQuantity)} ${unit} (가용 ${formatQuantity(stock.availableQuantity)})`
  })()

  return (
    <div className={styles.currentBox} aria-live="polite">
      <span>현재 재고</span>
      <strong>{value}</strong>
    </div>
  )
}
