import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Drawer } from '@/shared/ui/drawer'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { LeaveConfirmModal } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { partDetailQueryOptions } from '../../api/partsQuery'
import { ACTIVE_LABEL, ACTIVE_TONE, CATEGORY_OPTIONS } from '../../model/constants'
import { getUpdatePartErrorMessage } from '../../model/errorMessage'
import { toNumber, toNumberText } from '../../model/format'
import { updatePartSchema, type UpdatePartFormValue } from '../../model/partSchema'
import type { Part } from '../../model/types'
import { useUpdatePart } from '../../model/useUpdatePart'
import type { ActiveAction } from '../PartActiveModal'
import { CATEGORY_SELECT_OPTIONS, registerTextField } from '../partFormFields'
import * as styles from './PartDetailDrawer.css'

const FORM_ID = 'part-detail-form' // 아래 버튼 줄의 저장 버튼을 폼과 연결
const CATEGORY_FIELD_ID = 'part-detail-category'

type Props = {
  sku: string
  canManage: boolean // 지점 직원은 조회만 => 칸을 막고 저장, 활성 변경 버튼을 숨김
  onClose: () => void
  onActiveAction: (action: ActiveAction, part: Part) => void
}

// 부품 상세 서랍: 상세를 보면서 바로 수정까지 하는 화면 (저장 / 취소)
// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function PartDetailDrawer({ sku, canManage, onClose, onActiveAction }: Props) {
  const { data: part, isError } = useQuery(partDetailQueryOptions(sku))
  // 불러오는 중 서랍과 폼 서랍이 같이 씀 => 서랍이 바뀌어도 열기 직전 포커스 위치(누른 줄, 행 메뉴)를 그대로 기억
  const [returnFocusTo, setReturnFocusTo] = useState<HTMLElement | null>(null)
  const returnFocus = { returnFocusTo, onReturnFocusToChange: setReturnFocusTo }

  // 상세를 받기 전에는 불러오는 중 / 실패 문구만 보여줌 => 고칠 칸이 없어서 확인 없이 바로 닫힘
  if (!part) {
    return (
      <Drawer open onOpenChange={(open) => !open && onClose()} title="부품 상세" {...returnFocus}>
        <p className={styles.message}>
          {isError ? '부품 정보를 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Drawer>
    )
  }

  // 상세를 받은 뒤에 폼을 그림 => 받은 값으로 폼의 처음 값을 정함
  // 상세를 다시 받아도 폼은 새로 만들지 않아서 고치던 칸은 그대로 유지 (기준 정보는 PartDetailForm이 관리)
  return (
    <PartDetailForm
      part={part}
      canManage={canManage}
      onClose={onClose}
      onActiveAction={onActiveAction}
      returnFocus={returnFocus}
    />
  )
}

// 수정 요청에 들어가는 값이 같은지 (활성 여부, version, 수정 시각은 비교하지 않음)
function hasSameContent(a: Part, b: Part) {
  return (
    a.name === b.name &&
    a.category === b.category &&
    a.unitPrice === b.unitPrice &&
    a.safetyStock === b.safetyStock &&
    (a.description ?? '') === (b.description ?? '') &&
    (a.barcode ?? '') === (b.barcode ?? '')
  )
}

function toFormValue(part: Part): UpdatePartFormValue {
  return {
    name: part.name,
    category: part.category,
    unitPrice: toNumberText(String(part.unitPrice)),
    safetyStock: toNumberText(String(part.safetyStock)),
    description: part.description ?? '',
  }
}

// 폼 값 => 서버 요청 (part는 폼을 채운 기준 정보)
// 서버는 보낸 값으로 전체를 바꿈 => 화면에 없는 바코드도 받은 값 그대로 보내야 지워지지 않음
// version도 폼을 채운 정보의 값 => 그 사이 다른 사람이 고쳤으면 서버가 409로 막음
// 설명을 비우면 빈 문자열로 보내서 삭제
function toRequest(part: Part, { unitPrice, safetyStock, ...value }: UpdatePartFormValue) {
  return {
    ...value,
    sku: part.sku,
    unitPrice: toNumber(unitPrice),
    safetyStock: toNumber(safetyStock),
    barcode: part.barcode ?? undefined,
    version: part.version,
  }
}

type PartDetailFormProps = Omit<Props, 'sku'> & {
  part: Part // 최신 상세 (제목, 상태 배지, 활성 변경은 이 값으로)
  // 닫을 때 돌아갈 곳 (불러오는 중 서랍과 같이 씀)
  returnFocus: {
    returnFocusTo: HTMLElement | null
    onReturnFocusToChange: (element: HTMLElement) => void
  }
}

function PartDetailForm({
  part,
  canManage,
  onClose,
  onActiveAction,
  returnFocus,
}: PartDetailFormProps) {
  const { mutate, isPending: isSaving, error: saveError, reset: resetSave } = useUpdatePart(onClose)

  // 폼을 채운 기준 정보: 저장 요청의 version, 바코드는 화면 값과 같은 시점의 것을 씀
  // => 최신 version에 예전 화면 값을 붙여 보내 다른 사람의 수정을 덮어쓰지 않게
  const [basePart, setBasePart] = useState(part)
  // 상세를 다시 받았는데 고칠 수 있는 내용은 같음 (활성 변경 등) => 기준만 최신으로 옮김
  if (part.version !== basePart.version && hasSameContent(part, basePart)) {
    setBasePart(part)
  }
  // 다른 사람이 내용을 바꿈 => 최신 정보를 불러오기 전까지 저장을 막음
  const hasNewerContent = part.version !== basePart.version && !hasSameContent(part, basePart)

  const form = useForm<UpdatePartFormValue>({
    resolver: zodResolver(updatePartSchema),
    // 빈 칸은 저장할 때 검사, 한 번 저장을 누른 뒤에는 입력할 때마다 다시 검사 (부품 추가 모달과 같음)
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: toFormValue(part),
  })
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = form

  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    // 저장 중에는 닫지 않음
    if (open || isSaving) return
    // 고친 칸이 있으면 바로 닫지 않고 한 번 더 확인
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  // 분류 목록에 없는 분류(예전 값, 다른 화면에서 만든 값 등)도 빈칸이 아닌 현재 값으로 보이도록 목록에 추가
  const categoryOptions = CATEGORY_OPTIONS.includes(part.category)
    ? CATEGORY_SELECT_OPTIONS
    : [...CATEGORY_SELECT_OPTIONS, { value: part.category, label: part.category }]

  const handleSave = handleSubmit((value) => mutate(toRequest(basePart, value)))

  // 최신 정보로 폼을 다시 채움 (고치던 내용은 버림)
  const handleReload = () => {
    setBasePart(part)
    form.reset(toFormValue(part))
    resetSave()
  }

  return (
    <>
      <Drawer
        open
        onOpenChange={handleOpenChange}
        title={part.name}
        {...returnFocus}
        titleAddon={
          <Badge tone={ACTIVE_TONE[`${part.active}`]}>{ACTIVE_LABEL[`${part.active}`]}</Badge>
        }
        footer={
          canManage ? (
            <>
              {hasNewerContent ? (
                <p role="alert" className={styles.error}>
                  다른 사용자가 이 부품을 수정했습니다. 최신 정보를 불러온 뒤 다시 수정해 주세요.
                </p>
              ) : (
                saveError && (
                  <p role="alert" className={styles.error}>
                    {getUpdatePartErrorMessage(saveError)}
                  </p>
                )
              )}
              <Button
                variant="secondary"
                size="medium"
                onClick={() => handleOpenChange(false)}
                disabled={isSaving}
              >
                취소
              </Button>
              {hasNewerContent ? (
                <Button size="medium" onClick={handleReload}>
                  최신 정보 불러오기
                </Button>
              ) : (
                // 고친 칸이 없으면 저장할 내용이 없음 => 비활성
                <Button
                  type="submit"
                  form={FORM_ID}
                  size="medium"
                  isLoading={isSaving}
                  disabled={!isDirty}
                >
                  저장
                </Button>
              )}
            </>
          ) : (
            // 지점 직원: 고칠 수 없으니 닫기만
            <Button variant="secondary" size="medium" onClick={onClose}>
              닫기
            </Button>
          )
        }
      >
        {/* 첫 줄 부품코드 · 분류 · 단위, 아래 줄 등록일 (보조 정보라 작고 연하게) */}
        {/* 부품코드, 단위는 등록 후 바꿀 수 없음 (서버 수정 API에 없음) => 입력 칸 대신 여기에만 글자로 */}
        <p className={styles.summaryMeta}>
          <span className={styles.summarySku}>{part.sku}</span> · {part.category} · {part.unit}
        </p>
        <p className={styles.summaryDate}>등록일 {formatDate(part.createdAt)}</p>

        {/* 지점 직원은 조회만 => 입력 칸이 아닌 글자로 (고칠 수 있는 것처럼 보이지 않게) */}
        {!canManage && <PartInfo part={part} />}

        {canManage && (
          <form id={FORM_ID} onSubmit={handleSave} noValidate>
            {/* 저장 중에는 fieldset disabled로 안의 칸, 버튼을 한 번에 막음 */}
            <fieldset className={styles.form} disabled={isSaving}>
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>기본 정보</h3>
                <Input
                  label="부품명"
                  required
                  autoComplete="off"
                  error={errors.name?.message}
                  {...registerTextField(form, 'name')}
                />
                <Controller
                  name="category"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field
                      label="분류"
                      htmlFor={CATEGORY_FIELD_ID}
                      error={fieldState.error?.message}
                      isRequired
                    >
                      <Select
                        id={CATEGORY_FIELD_ID}
                        value={field.value}
                        onValueChange={field.onChange}
                        options={categoryOptions}
                        placeholder="분류 선택"
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? getFieldMessageId(CATEGORY_FIELD_ID) : undefined
                        }
                        disabled={isSaving}
                        className={styles.select}
                      />
                    </Field>
                  )}
                />
                <div className={styles.row}>
                  <Input
                    label="단가"
                    required
                    suffix="원"
                    autoComplete="off"
                    error={errors.unitPrice?.message}
                    {...registerTextField(form, 'unitPrice', { isNumber: true })}
                  />
                  <Input
                    label="안전재고 기본"
                    required
                    suffix={part.unit}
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
              </section>

              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>상태</h3>
                {/* 버튼만 둠: 바뀌는 영향은 확인 모달에서 안내 */}
                <div>
                  {part.active ? (
                    <Button
                      variant="dangerWeak"
                      size="medium"
                      onClick={() => onActiveAction('deactivate', part)}
                    >
                      비활성으로 바꾸기
                    </Button>
                  ) : (
                    // 비활성으로 바꾸기와 같은 자리, 같은 모양에서 색만 바뀌도록 primaryWeak 사용
                    <Button
                      variant="primaryWeak"
                      size="medium"
                      onClick={() => onActiveAction('activate', part)}
                    >
                      다시 활성으로
                    </Button>
                  )}
                </div>
              </section>
            </fieldset>
          </form>
        )}
      </Drawer>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}

// 지점 직원이 보는 상세: 고칠 수 없으니 입력 칸 대신 라벨과 값 (창고 수정 모달의 고정 정보와 같은 모양)
function PartInfo({ part }: { part: Part }) {
  const rows = [
    { label: '부품명', value: part.name },
    { label: '분류', value: part.category },
    { label: '단가', value: `${part.unitPrice.toLocaleString('ko-KR')}원` },
    { label: '안전재고 기본', value: `${part.safetyStock.toLocaleString('ko-KR')} ${part.unit}` },
    { label: '설명 · 메모', value: part.description || '-' },
  ]
  return (
    <section className={`${styles.section} ${styles.infoSection}`}>
      <h3 className={styles.sectionTitle}>기본 정보</h3>
      <dl className={styles.info}>
        {rows.map(({ label, value }) => (
          <div key={label} className={styles.infoRow}>
            <dt className={styles.infoLabel}>{label}</dt>
            <dd className={styles.infoValue}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
