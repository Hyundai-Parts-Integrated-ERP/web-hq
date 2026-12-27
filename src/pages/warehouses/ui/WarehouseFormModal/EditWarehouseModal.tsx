import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import {
  confirmModalStyles as modalStyles,
  LeaveConfirmModal,
  Modal,
  ModalClose,
} from '@/shared/ui/modal'
import { WAREHOUSE_TYPE_LABEL } from '../../model/constants'
import {
  getUpdateWarehouseErrorMessage,
  getUpdateWarehouseFieldError,
} from '../../model/errorMessage'
import type { Warehouse } from '@/entities/warehouse'
import { useUpdateWarehouse } from '../../model/useUpdateWarehouse'
import { updateWarehouseSchema, type UpdateWarehouseFormValue } from '../../model/warehouseSchema'
import { registerTextField } from './registerTextField'
import * as styles from './WarehouseFormModal.css'

const CLOSE_ICON_SIZE_PX = 18

type Props = {
  warehouse: Warehouse // 목록의 최신 창고 => 409 뒤 다시 받으면 새 version으로 바뀜
  supplyWarehouseName?: string // 지점의 담당 권역 창고 이름
  onClose: () => void
}

// 고칠 수 있는 값(이름, 주소)이 같은지 (활성 여부, version은 비교하지 않음)
function hasSameContent(a: Warehouse, b: Warehouse) {
  return a.name === b.name && (a.address ?? '') === (b.address ?? '')
}

function toFormValue(warehouse: Warehouse): UpdateWarehouseFormValue {
  return { name: warehouse.name, address: warehouse.address ?? '' }
}

// 수정은 이름과 주소만 (서버: 코드, 유형, 담당 창고는 등록 후 변경 불가)
// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function EditWarehouseModal({ warehouse, supplyWarehouseName, onClose }: Props) {
  const { mutate, isPending, error, reset: resetSave } = useUpdateWarehouse(onClose)

  // 폼을 채운 기준 창고: 저장 요청의 version은 화면 값과 같은 시점의 것을 씀
  // => 최신 version에 예전 화면 값을 붙여 보내 다른 사람의 수정을 덮어쓰지 않게 (부품 상세와 같음)
  const [baseWarehouse, setBaseWarehouse] = useState(warehouse)
  // 목록을 다시 받았는데 이름, 주소는 같음 (활성 변경 등) => 기준만 최신으로 옮김
  if (warehouse.version !== baseWarehouse.version && hasSameContent(warehouse, baseWarehouse)) {
    setBaseWarehouse(warehouse)
  }
  // 다른 사람이 이름이나 주소를 바꿈 => 최신 정보를 불러오기 전까지 저장을 막음
  const hasNewerContent =
    warehouse.version !== baseWarehouse.version && !hasSameContent(warehouse, baseWarehouse)

  const form = useForm<UpdateWarehouseFormValue>({
    resolver: zodResolver(updateWarehouseSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    // 처음 값은 연 순간의 창고 => 그 사이 목록을 다시 받아도 고치던 칸은 그대로
    defaultValues: toFormValue(warehouse),
  })
  const {
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = form

  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  // 빈 주소는 null => 서버에서 주소를 비움 (생략하면 기존 주소가 남음)
  // version은 폼을 채운 기준 창고 값 => 그 사이 다른 사람이 고쳤으면 서버가 409로 막음
  // 이름 중복은 창고명 칸 아래, 나머지 오류는 버튼 위
  const fieldError = error ? getUpdateWarehouseFieldError(error) : undefined
  const handleSave = handleSubmit(({ name, address }) =>
    mutate(
      {
        code: baseWarehouse.code,
        name,
        address: address || null,
        version: baseWarehouse.version,
      },
      {
        onError: (serverError) => {
          const matched = getUpdateWarehouseFieldError(serverError)
          if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
        },
      },
    ),
  )

  // 최신 정보로 폼을 다시 채움 (고치던 내용은 버림)
  const handleReload = () => {
    setBaseWarehouse(warehouse)
    form.reset(toFormValue(warehouse))
    resetSave()
  }

  const supply =
    warehouse.type === 'BRANCH'
      ? `${supplyWarehouseName ?? warehouse.supplyWarehouseCode} (${warehouse.supplyWarehouseCode})`
      : '-'

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="창고 수정" className={styles.content}>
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

        <form className={styles.form} onSubmit={handleSave} noValidate>
          <dl className={styles.fixedInfo}>
            <dt className={styles.fixedLabel}>창고 코드</dt>
            <dd className={styles.fixedValue}>{warehouse.code}</dd>
            <dt className={styles.fixedLabel}>유형</dt>
            <dd className={styles.fixedValue}>{WAREHOUSE_TYPE_LABEL[warehouse.type]}</dd>
            <dt className={styles.fixedLabel}>담당 창고</dt>
            <dd className={styles.fixedValue}>{supply}</dd>
          </dl>

          <fieldset className={styles.fields} disabled={isPending}>
            <Input
              label="창고명"
              required
              autoComplete="off"
              error={errors.name?.message}
              {...registerTextField(form, 'name')}
            />
            <Input
              label="주소"
              autoComplete="off"
              error={errors.address?.message}
              {...registerTextField(form, 'address')}
            />
          </fieldset>

          {hasNewerContent ? (
            <p role="alert" className={modalStyles.error}>
              다른 사용자가 이 창고를 수정했습니다. 최신 정보를 불러온 뒤 다시 수정해 주세요.
            </p>
          ) : (
            error &&
            !fieldError && (
              <p role="alert" className={modalStyles.error}>
                {getUpdateWarehouseErrorMessage(error)}
              </p>
            )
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
            {hasNewerContent ? (
              <Button type="button" size="medium" onClick={handleReload}>
                최신 정보 불러오기
              </Button>
            ) : (
              // 고친 칸이 없으면 저장할 내용이 없음 => 비활성
              <Button type="submit" size="medium" isLoading={isPending} disabled={!isDirty}>
                저장
              </Button>
            )}
          </div>
        </form>
      </Modal>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
