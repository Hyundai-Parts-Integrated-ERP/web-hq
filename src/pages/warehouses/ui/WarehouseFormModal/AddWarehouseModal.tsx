import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import {
  confirmModalStyles as modalStyles,
  LeaveConfirmModal,
  Modal,
  ModalClose,
} from '@/shared/ui/modal'
import { RadioGroup } from '@/shared/ui/radio'
import { Select } from '@/shared/ui/select'
import { WAREHOUSE_TYPE_LABEL, WAREHOUSE_TYPES } from '../../model/constants'
import {
  getCreateWarehouseErrorMessage,
  getCreateWarehouseFieldError,
} from '../../model/errorMessage'
import type { Warehouse, WarehouseType } from '../../model/types'
import { useCreateWarehouse } from '../../model/useCreateWarehouse'
import {
  CODE_NUMBER_LENGTH,
  CODE_PREFIX,
  getNextWarehouseNumber,
  toWarehouseCode,
} from '../../model/warehouseCode'
import { createWarehouseSchema, type CreateWarehouseFormValue } from '../../model/warehouseSchema'
import { registerTextField } from './registerTextField'
import * as styles from './WarehouseFormModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 칸 id: 라벨, 오류 문구와 연결
const FIELD_ID = {
  supply: 'add-warehouse-supply',
} as const
const TYPE_LABEL_ID = 'add-warehouse-type-label'

const TYPE_OPTIONS = WAREHOUSE_TYPES.map((type) => ({
  value: type,
  label: WAREHOUSE_TYPE_LABEL[type],
}))

// 폼 값 => 서버 요청 (권역 창고는 담당 창고 null, 빈 주소는 보내지 않음)
function toRequest({ code, supplyWarehouseCode, address, ...value }: CreateWarehouseFormValue) {
  return {
    ...value,
    code: toWarehouseCode(value.type, code), // 번호 앞에 유형 접두어를 붙여 보냄
    address: address || undefined,
    supplyWarehouseCode: value.type === 'BRANCH' ? supplyWarehouseCode : null,
  }
}

type Props = {
  hqWarehouses: Warehouse[] // 담당 권역 창고 후보 (활성만)
  warehouseCodes: string[] // 등록된 모든 창고 코드 (비활성 포함) => 다음 번호 계산
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function AddWarehouseModal({ hqWarehouses, warehouseCodes, onClose }: Props) {
  const { mutate, isPending, error } = useCreateWarehouse(onClose)

  const form = useForm<CreateWarehouseFormValue>({
    resolver: zodResolver(createWarehouseSchema),
    // 빈 칸은 등록을 누를 때 검사, 한 번 등록을 누른 뒤에는 입력할 때마다 다시 검사
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    // 지점이 대부분이라 지점을 먼저 골라 두고, 코드는 지점의 다음 번호로 채워 둠
    defaultValues: {
      code: getNextWarehouseNumber('BRANCH', warehouseCodes),
      name: '',
      type: 'BRANCH',
      supplyWarehouseCode: '',
      address: '',
    },
  })
  const {
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = form

  // 유형을 바꾸면 접두어가 바뀌고, 번호도 그 유형의 다음 번호로 (직접 고친 번호는 그대로 둠)
  const changeType = (current: WarehouseType, next: WarehouseType) => {
    const isAutoNumber = getValues('code') === getNextWarehouseNumber(current, warehouseCodes)
    if (isAutoNumber) setValue('code', getNextWarehouseNumber(next, warehouseCodes))
  }

  // 담당 창고는 지점일 때만 보임
  const type = useWatch({ control, name: 'type' })
  const isBranch = type === 'BRANCH'

  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    // 등록 중에는 닫지 않음
    if (open || isPending) return
    // 작성 중이면 바로 닫지 않고 한 번 더 확인
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const supplyOptions = hqWarehouses.map((warehouse) => ({
    value: warehouse.code,
    label: `${warehouse.name} (${warehouse.code})`,
  }))

  // 코드 중복은 칸 아래, 나머지 오류는 버튼 위
  const fieldError = error ? getCreateWarehouseFieldError(error) : undefined
  const handleCreate = handleSubmit((value) => {
    // 고른 담당 창고가 그 사이 비활성으로 바뀌어 후보에서 빠졌으면 보내지 않고 다시 고르게 함
    // (서버는 존재하는 권역 창고인지만 확인함)
    const isSupplyAvailable = hqWarehouses.some(
      (warehouse) => warehouse.code === value.supplyWarehouseCode,
    )
    if (value.type === 'BRANCH' && !isSupplyAvailable) {
      setValue('supplyWarehouseCode', '')
      setError(
        'supplyWarehouseCode',
        { message: '선택한 권역 창고를 쓸 수 없습니다. 다시 선택해 주세요.' },
        { shouldFocus: true },
      )
      return
    }
    mutate(toRequest(value), {
      onError: (serverError) => {
        const matched = getCreateWarehouseFieldError(serverError)
        if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
      },
    })
  })

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="창고 추가" className={styles.content}>
        <ModalClose asChild>
          <button
            type="button"
            className={modalStyles.closeButton}
            disabled={isPending}
            aria-label="닫기"
          >
            <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
          </button>
        </ModalClose>

        <form className={styles.form} onSubmit={handleCreate} noValidate>
          {/* 등록 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 */}
          <fieldset className={styles.fields} disabled={isPending}>
            {/* 라디오 묶음은 label로 연결할 수 없어 묶음 이름(aria-labelledby)으로 연결 */}
            <div className={styles.picker}>
              <span id={TYPE_LABEL_ID} className={styles.pickerLabel}>
                유형
                <span className={styles.required} aria-hidden>
                  *
                </span>
              </span>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    className={styles.radioRow}
                    value={field.value}
                    onValueChange={(next) => {
                      changeType(field.value, next as WarehouseType)
                      field.onChange(next)
                    }}
                    options={TYPE_OPTIONS}
                    aria-labelledby={TYPE_LABEL_ID}
                    disabled={isPending}
                  />
                )}
              />
            </div>

            <div className={styles.row}>
              <Input
                label="창고 코드"
                required
                prefix={CODE_PREFIX[type]}
                placeholder="001"
                inputMode="numeric"
                maxLength={CODE_NUMBER_LENGTH}
                autoComplete="off"
                error={errors.code?.message}
                {...registerTextField(form, 'code')}
                // 숫자 말고는 입력되지 않게 (붙여 넣은 글자도 숫자만 남김)
                onInput={(event) => {
                  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '')
                }}
              />
              <Input
                label="창고명"
                required
                placeholder={isBranch ? '서울 서초지점' : '인천 창고'}
                autoComplete="off"
                error={errors.name?.message}
                {...registerTextField(form, 'name')}
              />
            </div>

            {isBranch && (
              <Controller
                name="supplyWarehouseCode"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="담당 권역 창고"
                    htmlFor={FIELD_ID.supply}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <Select
                      id={FIELD_ID.supply}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={supplyOptions}
                      placeholder="권역 창고 선택"
                      required
                      disabled={isPending}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={getFieldMessageId(FIELD_ID.supply)}
                      className={styles.select}
                    />
                  </Field>
                )}
              />
            )}

            <Input
              label="주소"
              placeholder="서울특별시 서초구 서초동"
              autoComplete="off"
              error={errors.address?.message}
              {...registerTextField(form, 'address')}
            />
          </fieldset>

          {error && !fieldError && (
            <p role="alert" className={modalStyles.error}>
              {getCreateWarehouseErrorMessage(error)}
            </p>
          )}

          <div className={styles.actions}>
            <Button
              type="button"
              variant="secondary"
              size="medium"
              // 취소 버튼도 X, ESC와 같은 길로 => 작성 중이면 확인 모달
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              취소
            </Button>
            <Button type="submit" size="medium" isLoading={isPending}>
              등록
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
