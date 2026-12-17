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
import { getUpdateWarehouseErrorMessage } from '../../model/errorMessage'
import type { Warehouse } from '../../model/types'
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

// 수정은 이름과 주소만 (서버: 코드, 유형, 담당 창고는 등록 후 변경 불가)
// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function EditWarehouseModal({ warehouse, supplyWarehouseName, onClose }: Props) {
  const { mutate, isPending, error } = useUpdateWarehouse(onClose)

  const form = useForm<UpdateWarehouseFormValue>({
    resolver: zodResolver(updateWarehouseSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    // 처음 값은 연 순간의 창고 => 그 사이 목록을 다시 받아도 고치던 칸은 그대로
    defaultValues: { name: warehouse.name, address: warehouse.address ?? '' },
  })
  const {
    handleSubmit,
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
  // version은 지금 목록 값 => 409 안내 뒤 다시 저장하면 최신 version으로 보냄
  const handleSave = handleSubmit(({ name, address }) =>
    mutate({ code: warehouse.code, name, address: address || null, version: warehouse.version }),
  )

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

          {error && (
            <p role="alert" className={modalStyles.error}>
              {getUpdateWarehouseErrorMessage(error)}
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
            <Button type="submit" size="medium" isLoading={isPending} disabled={!isDirty}>
              저장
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
