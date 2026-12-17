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
import { getChangeVendorErrorMessage } from '../../model/errorMessage'
import type { Vendor } from '../../model/types'
import { useUpdateVendor } from '../../model/useUpdateVendor'
import { updateVendorSchema, type UpdateVendorFormValue } from '../../model/vendorSchema'
import { registerTextField } from './registerTextField'
import * as styles from './VendorFormModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 고칠 수 있는 값이 같은지 (활성 여부, version은 비교하지 않음)
// 거래 조건도 비교 => 화면에 없지만 다른 곳에서 바뀌었으면 예전 값으로 덮어쓰지 않게
function hasSameContent(a: Vendor, b: Vendor) {
  return (
    a.name === b.name &&
    a.address === b.address &&
    a.phone === b.phone &&
    (a.contactPerson ?? '') === (b.contactPerson ?? '') &&
    (a.paymentTerms ?? '') === (b.paymentTerms ?? '')
  )
}

function toFormValue(vendor: Vendor): UpdateVendorFormValue {
  return {
    name: vendor.name,
    contactPerson: vendor.contactPerson ?? '',
    phone: vendor.phone,
    address: vendor.address,
  }
}

type Props = {
  vendor: Vendor // 최신 상세 => 409 뒤 다시 받으면 새 version으로 바뀜
  onClose: () => void
}

// 수정은 코드를 뺀 정보 (서버: 코드는 등록 후 변경 불가)
// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function EditVendorModal({ vendor, onClose }: Props) {
  const { mutate, isPending, error, reset: resetSave } = useUpdateVendor(onClose)

  // 폼을 채운 기준 공급사: 저장 요청의 version, 거래 조건은 화면 값과 같은 시점의 것을 씀
  // => 최신 version에 예전 화면 값을 붙여 보내 다른 사람의 수정을 덮어쓰지 않게 (창고, 부품과 같음)
  const [baseVendor, setBaseVendor] = useState(vendor)
  // 상세를 다시 받았는데 고칠 수 있는 내용은 같음 (활성 변경 등) => 기준만 최신으로 옮김
  if (vendor.version !== baseVendor.version && hasSameContent(vendor, baseVendor)) {
    setBaseVendor(vendor)
  }
  // 다른 사람이 내용을 바꿈 => 최신 정보를 불러오기 전까지 저장을 막음
  const hasNewerContent =
    vendor.version !== baseVendor.version && !hasSameContent(vendor, baseVendor)

  const form = useForm<UpdateVendorFormValue>({
    resolver: zodResolver(updateVendorSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: toFormValue(vendor),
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

  // 서버는 보낸 값으로 통째로 바꿈 => 빈 담당자는 null로 지우고, 거래 조건은 기준 공급사 값 그대로
  const handleSave = handleSubmit(({ contactPerson, ...value }) =>
    mutate({
      ...value,
      code: baseVendor.code,
      contactPerson: contactPerson || null,
      paymentTerms: baseVendor.paymentTerms,
      version: baseVendor.version,
    }),
  )

  // 최신 정보로 폼을 다시 채움 (고치던 내용은 버림)
  const handleReload = () => {
    setBaseVendor(vendor)
    form.reset(toFormValue(vendor))
    resetSave()
  }

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="공급사 수정" className={styles.content}>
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
            <dt className={styles.fixedLabel}>공급사 코드</dt>
            <dd className={styles.fixedValue}>{vendor.code}</dd>
          </dl>

          <fieldset className={styles.fields} disabled={isPending}>
            <Input
              label="공급사명"
              required
              autoComplete="off"
              error={errors.name?.message}
              {...registerTextField(form, 'name')}
            />
            <div className={styles.row}>
              <Input
                label="담당자"
                autoComplete="off"
                error={errors.contactPerson?.message}
                {...registerTextField(form, 'contactPerson')}
              />
              <Input
                label="연락처"
                required
                type="tel"
                autoComplete="off"
                error={errors.phone?.message}
                {...registerTextField(form, 'phone')}
              />
            </div>
            <Input
              label="주소"
              required
              autoComplete="off"
              error={errors.address?.message}
              {...registerTextField(form, 'address')}
            />
          </fieldset>

          {hasNewerContent ? (
            <p role="alert" className={modalStyles.error}>
              다른 사용자가 이 공급사를 수정했습니다. 최신 정보를 불러온 뒤 다시 수정해 주세요.
            </p>
          ) : (
            error && (
              <p role="alert" className={modalStyles.error}>
                {getChangeVendorErrorMessage(error)}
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
