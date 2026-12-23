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
import { getCreateVendorErrorMessage, getCreateVendorFieldError } from '../../model/errorMessage'
import { useCreateVendor } from '../../model/useCreateVendor'
import { createVendorSchema, type CreateVendorFormValue } from '../../model/vendorSchema'
import { registerTextField } from './registerTextField'
import * as styles from './VendorFormModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 폼 값 => 서버 요청 (빈 담당자는 보내지 않음, 거래 조건은 화면에서 다루지 않음)
function toRequest({ contactPerson, ...value }: CreateVendorFormValue) {
  return { ...value, contactPerson: contactPerson || undefined }
}

type Props = {
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function AddVendorModal({ onClose }: Props) {
  const { mutate, isPending, error } = useCreateVendor(onClose)

  const form = useForm<CreateVendorFormValue>({
    resolver: zodResolver(createVendorSchema),
    // 빈 칸은 등록을 누를 때 검사, 한 번 등록을 누른 뒤에는 입력할 때마다 다시 검사
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { code: '', name: '', contactPerson: '', phone: '', address: '' },
  })
  const {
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

  // 코드 중복은 칸 아래, 나머지 오류는 버튼 위
  const fieldError = error ? getCreateVendorFieldError(error) : undefined
  const handleCreate = handleSubmit((value) =>
    mutate(toRequest(value), {
      onError: (serverError) => {
        const matched = getCreateVendorFieldError(serverError)
        if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
      },
    }),
  )

  return (
    <>
      <Modal open onOpenChange={handleOpenChange} title="공급사 추가" className={styles.content}>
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
            <div className={styles.row}>
              <Input
                label="공급사 코드"
                required
                placeholder="VD-007"
                autoComplete="off"
                error={errors.code?.message}
                {...registerTextField(form, 'code')}
              />
              <Input
                label="공급사명"
                required
                placeholder="현대모비스"
                autoComplete="off"
                error={errors.name?.message}
                {...registerTextField(form, 'name')}
              />
            </div>
            <div className={styles.row}>
              <Input
                label="담당자"
                placeholder="홍길동"
                autoComplete="off"
                error={errors.contactPerson?.message}
                {...registerTextField(form, 'contactPerson')}
              />
              <Input
                label="연락처"
                required
                type="tel"
                placeholder="02-1234-5678"
                autoComplete="off"
                error={errors.phone?.message}
                {...registerTextField(form, 'phone')}
              />
            </div>
            <Input
              label="주소"
              required
              placeholder="서울특별시 강남구 역삼동"
              autoComplete="off"
              error={errors.address?.message}
              {...registerTextField(form, 'address')}
            />
          </fieldset>

          {error && !fieldError && (
            <p role="alert" className={modalStyles.error}>
              {getCreateVendorErrorMessage(error)}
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
