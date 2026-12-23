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
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { getCreatePartErrorMessage, getCreatePartFieldError } from '../../model/errorMessage'
import { toNumber } from '../../model/format'
import { createPartSchema, type CreatePartFormValue } from '../../model/partSchema'
import { useCreatePart } from '../../model/useCreatePart'
import { CATEGORY_SELECT_OPTIONS, registerTextField, UNIT_SELECT_OPTIONS } from '../partFormFields'
import * as styles from './AddPartModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 칸 id: 라벨, 오류 문구와 연결
const FIELD_ID = {
  category: 'add-part-category',
  unit: 'add-part-unit',
} as const

// 폼 값 => 서버 요청 (단가, 안전재고는 숫자로, 빈 설명은 보내지 않음)
function toRequest({ unitPrice, safetyStock, description, ...value }: CreatePartFormValue) {
  return {
    ...value,
    unitPrice: toNumber(unitPrice),
    safetyStock: toNumber(safetyStock),
    description: description || undefined,
  }
}

type Props = {
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function AddPartModal({ onClose }: Props) {
  const { mutate, isPending, error } = useCreatePart(onClose)

  const form = useForm<CreatePartFormValue>({
    resolver: zodResolver(createPartSchema),
    // 빈 칸은 등록을 누를 때 검사, 한 번 등록을 누른 뒤에는 입력할 때마다 다시 검사
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    // 선택 칸(분류, 단위)도 키를 넣어 둠 => 빠져 있으면 isDirty가 늘 true
    defaultValues: {
      sku: '',
      name: '',
      category: '',
      unit: '',
      unitPrice: '',
      safetyStock: '',
      description: '',
    },
  })
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = form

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

  // 안전재고 칸 뒤에 고른 단위를 붙임 (고르기 전에는 비움)
  const unit = useWatch({ control, name: 'unit' })

  // 부품코드 중복은 칸 아래, 나머지 오류는 버튼 위
  const fieldError = error ? getCreatePartFieldError(error) : undefined
  const handleCreate = handleSubmit((value) =>
    mutate(toRequest(value), {
      onError: (serverError) => {
        const matched = getCreatePartFieldError(serverError)
        if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
      },
    }),
  )

  return (
    <>
      <Modal
        open
        onOpenChange={handleOpenChange}
        title="부품 추가"
        description="재고는 등록 후 재고 현황에서 창고별로 추가합니다."
        className={styles.content}
      >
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
          {/* 등록 중에는 칸을 막음 => 보낸 값과 화면 값이 달라지지 않게 (실패하면 다시 고칠 수 있음) */}
          <fieldset className={styles.fields} disabled={isPending}>
            <Input
              label="부품코드 (SKU)"
              required
              placeholder="BRK-PAD-FR-002"
              autoComplete="off"
              error={errors.sku?.message}
              {...registerTextField(form, 'sku')}
            />
            <Input
              label="부품명"
              required
              placeholder="브레이크 패드 (전륜, 대형)"
              autoComplete="off"
              error={errors.name?.message}
              {...registerTextField(form, 'name')}
            />

            <div className={styles.row}>
              <Controller
                name="category"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="분류"
                    htmlFor={FIELD_ID.category}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <Select
                      id={FIELD_ID.category}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={CATEGORY_SELECT_OPTIONS}
                      placeholder="분류 선택"
                      required
                      disabled={isPending}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? getFieldMessageId(FIELD_ID.category) : undefined
                      }
                      className={styles.select}
                    />
                  </Field>
                )}
              />
              <Controller
                name="unit"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    label="단위"
                    htmlFor={FIELD_ID.unit}
                    error={fieldState.error?.message}
                    isRequired
                  >
                    <Select
                      id={FIELD_ID.unit}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={UNIT_SELECT_OPTIONS}
                      placeholder="단위 선택"
                      required
                      disabled={isPending}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? getFieldMessageId(FIELD_ID.unit) : undefined
                      }
                      className={styles.select}
                    />
                  </Field>
                )}
              />
            </div>

            <div className={styles.row}>
              <Input
                label="단가"
                required
                placeholder="42,000"
                suffix="원"
                autoComplete="off"
                error={errors.unitPrice?.message}
                {...registerTextField(form, 'unitPrice', { isNumber: true })}
              />
              <Input
                label="안전재고 기본"
                required
                placeholder="20"
                suffix={unit || undefined}
                autoComplete="off"
                error={errors.safetyStock?.message}
                {...registerTextField(form, 'safetyStock', { isNumber: true })}
              />
            </div>

            <Textarea
              label="설명 · 메모"
              placeholder="규격, 호환 차종 등"
              error={errors.description?.message}
              {...form.register('description')}
            />
          </fieldset>

          {error && !fieldError && (
            <p role="alert" className={modalStyles.error}>
              {getCreatePartErrorMessage(error)}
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
      {/* 작성 중 닫기 확인: 부품 추가 모달 위에 겹쳐 띄움 */}
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
