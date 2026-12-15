import { zodResolver } from '@hookform/resolvers/zod'
import { type FocusEvent, useState } from 'react'
import { Controller, type UseFormReturn, useForm, useWatch } from 'react-hook-form'
import { ROLE_LABEL } from '@/entities/session'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Modal, ModalClose } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import {
  CREATABLE_ROLES_BY_TENANCY,
  POSITION_OPTIONS,
  TENANCY_OPTIONS,
  WORK_CONTEXT_BY_TENANCY,
} from '../../model/constants'
import {
  createUserSchema,
  findTenancy,
  type CreateUserFormValue,
} from '../../model/createUserSchema'
import { getCreateUserErrorMessage, getCreateUserFieldError } from '../../model/errorMessage'
import { useCreateUser } from '../../model/useCreateUser'
import * as styles from './AddUserModal.css'
import TemporaryPassword from '../TemporaryPassword/TemporaryPassword'
import LeaveConfirmModal from '../LeaveConfirmModal'
// 확인 모달 공통 모양(X 버튼, 오류 문구, 가운데 정렬)
import * as modalStyles from '../UserStatusModal/UserStatusModal.css'

const CLOSE_ICON_SIZE_PX = 18

// 칸 id: 라벨, 안내 문구와 연결
const FIELD_ID = {
  tenancyCode: 'add-user-tenancy',
  role: 'add-user-role',
  position: 'add-user-position',
} as const

const TENANCY_SELECT_OPTIONS = TENANCY_OPTIONS.map(({ code, name }) => ({
  value: code,
  label: `${name} (${code})`,
}))

const POSITION_SELECT_OPTIONS = POSITION_OPTIONS.map((position) => ({
  value: position,
  label: position,
}))

// 소속을 고르면 그 소속에서 가능한 역할만 보여줌 => 서버의 소속, 역할 불일치 오류를 막음
function getRoleOptions(tenancyCode: string | undefined) {
  const tenancy = tenancyCode ? findTenancy(tenancyCode) : undefined
  if (!tenancy) return []
  return CREATABLE_ROLES_BY_TENANCY[tenancy.type].map((role) => ({
    value: role,
    label: ROLE_LABEL[role],
  }))
}

type Props = {
  onClose: () => void
}

// 열려 있을 때만 그려짐 => 닫으면 입력값, 결과값 사라짐
export default function AddUserModal({ onClose }: Props) {
  const { mutate, data, isPending, error } = useCreateUser()

  // 폼은 이 모달이 가짐 => X, ESC, 바깥 클릭 때 작성 중인지(isDirty) 알 수 있음
  // (AddUserForm 안에 두면 닫기를 처리하는 이 모달은 입력 여부를 모름)
  const form = useForm<CreateUserFormValue>({
    resolver: zodResolver(createUserSchema),
    // 빈 칸은 등록을 누를 때 검사 (값이 있는 칸은 AddUserForm의 registerText가 칸을 떠날 때 검사)
    // 한 번 등록을 누른 뒤에는 입력할 때마다 다시 검사 => 고치는 즉시 오류가 사라짐
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    // 선택 칸(역할, 직급)도 키를 넣어 둠 => 빠져 있으면 칸이 생기는 순간 처음 값과 달라져 isDirty가 늘 true
    defaultValues: {
      employeeNumber: '',
      name: '',
      email: '',
      tenancyCode: '',
      role: undefined,
      position: undefined,
    },
  })
  // 처음 값과 다르면 true => 입력했다가 모두 지우면 다시 false
  const { isDirty } = form.formState
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    // 등록 중에는 닫지 않음
    if (open || isPending) return
    // 작성 중이면 바로 닫지 않고 한 번 더 확인 (등록이 끝난 뒤에는 묻지 않음)
    if (!data && isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  // 등록 후: 임시 비밀번호 안내 (비밀번호 재발급과 같은 모양)
  if (data) {
    return (
      <Modal
        open
        onOpenChange={handleOpenChange}
        title="사용자를 등록했습니다."
        description={`${data.name}(${data.employeeNumber}) 님의 임시 비밀번호입니다.\n이 창을 닫으면 다시 볼 수 없습니다.`}
        className={modalStyles.content}
      >
        <CloseButton />
        <TemporaryPassword password={data.temporaryPassword} onClose={onClose} />
      </Modal>
    )
  }

  return (
    <>
      <Modal
        open
        onOpenChange={handleOpenChange}
        title="사용자 추가"
        description="임시 비밀번호는 자동으로 발급되며, 첫 로그인 때 비밀번호를 변경해야 합니다."
        className={styles.content}
      >
        <CloseButton disabled={isPending} />
        <AddUserForm
          form={form}
          onSubmit={(value, onFieldError) => mutate(toRequest(value), { onError: onFieldError })}
          // 취소 버튼도 X, ESC와 같은 길로 => 작성 중이면 확인 모달
          onCancel={() => handleOpenChange(false)}
          isPending={isPending}
          error={error}
        />
      </Modal>
      {/* 작성 중 닫기 확인: 사용자 추가 모달 위에 겹쳐 띄움 */}
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}

function CloseButton({ disabled }: { disabled?: boolean }) {
  return (
    <ModalClose asChild>
      <button
        type="button"
        className={modalStyles.closeButton}
        disabled={disabled}
        aria-label="닫기"
      >
        <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
      </button>
    </ModalClose>
  )
}

// 폼 값 => 서버 요청 (소속 이름, 근무 형태는 고른 소속으로 채움)
function toRequest({ position, ...value }: CreateUserFormValue) {
  const tenancy = findTenancy(value.tenancyCode)
  return {
    ...value,
    position: position || undefined,
    tenancyName: tenancy?.name ?? '',
    workContext: WORK_CONTEXT_BY_TENANCY[tenancy?.type ?? 'BRANCH'],
  }
}

// 글자로 입력하는 칸 (소속, 역할, 직급은 선택 칸)
type TextFieldName = 'employeeNumber' | 'name' | 'email'

type AddUserFormProps = {
  form: UseFormReturn<CreateUserFormValue> // AddUserModal이 만든 폼
  onSubmit: (value: CreateUserFormValue, onError: (error: Error) => void) => void
  onCancel: () => void
  isPending: boolean
  error: Error | null
}

function AddUserForm({ form, onSubmit, onCancel, isPending, error }: AddUserFormProps) {
  const {
    register,
    control,
    handleSubmit,
    resetField,
    setError,
    trigger,
    getFieldState,
    formState: { errors },
  } = form // 폼 설정(검사 시점, 처음 값)은 AddUserModal에서

  // 글자 입력 칸 연결
  // - 값을 넣고 칸을 떠나면 바로 검사 => 잘못 넣은 값은 바로 알려 줌
  // - 빈 채로 떠나면 검사하지 않음 => 눌렀다 지나가기만 해도 오류가 뜨지 않음 (빈 칸은 등록할 때 검사)
  // - 오류가 난 칸은 입력할 때마다 다시 검사 => 고치는 즉시 오류가 사라짐
  const registerText = (name: TextFieldName) =>
    register(name, {
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        if (event.target.value.trim()) void trigger(name)
      },
      onChange: () => {
        if (getFieldState(name).error) void trigger(name)
      },
    })

  // 소속 칸만 지켜봄 => 다른 칸을 입력할 때는 역할 목록을 다시 계산하지 않음
  const tenancyCode = useWatch({ control, name: 'tenancyCode' })
  const roleOptions = getRoleOptions(tenancyCode)

  // 사번, 이메일 중복은 해당 칸 아래에 표시 => 나머지 오류만 버튼 위에 표시
  const fieldError = error ? getCreateUserFieldError(error) : undefined
  const showFieldError = (serverError: Error) => {
    const matched = getCreateUserFieldError(serverError)
    if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit((value) => onSubmit(value, showFieldError))}
      noValidate
    >
      <div className={styles.row}>
        <Input
          label="사번"
          required
          placeholder="BR006"
          hint="영문 대문자와 숫자, 10자 이내"
          autoComplete="off"
          error={errors.employeeNumber?.message}
          {...registerText('employeeNumber')}
        />
        <Input
          label="이름"
          required
          placeholder="오지훈"
          autoComplete="off"
          error={errors.name?.message}
          {...registerText('name')}
        />
      </div>

      <Input
        label="이메일"
        required
        type="email"
        placeholder="name@allright.com"
        autoComplete="off"
        error={errors.email?.message}
        {...registerText('email')}
      />

      <div className={styles.row}>
        <Controller
          name="tenancyCode"
          control={control}
          render={({ field, fieldState }) => (
            <Field
              label="소속"
              htmlFor={FIELD_ID.tenancyCode}
              error={fieldState.error?.message}
              isRequired
            >
              <Select
                id={FIELD_ID.tenancyCode}
                value={field.value}
                onValueChange={(nextTenancyCode) => {
                  field.onChange(nextTenancyCode)
                  // 소속이 바뀌면 고를 수 있는 역할도 바뀌어서 역할을 비움
                  resetField('role')
                }}
                options={TENANCY_SELECT_OPTIONS}
                placeholder="소속 선택"
                aria-invalid={!!fieldState.error}
                aria-describedby={
                  fieldState.error ? getFieldMessageId(FIELD_ID.tenancyCode) : undefined
                }
                className={styles.select}
              />
            </Field>
          )}
        />
        <Controller
          name="role"
          control={control}
          render={({ field, fieldState }) => (
            <Field
              label="역할"
              htmlFor={FIELD_ID.role}
              hint={roleOptions.length === 0 ? '소속을 먼저 선택해 주세요.' : undefined}
              error={fieldState.error?.message}
              isRequired
            >
              <Select
                id={FIELD_ID.role}
                value={field.value ?? ''}
                onValueChange={field.onChange}
                options={roleOptions}
                placeholder="역할 선택"
                disabled={roleOptions.length === 0}
                aria-invalid={!!fieldState.error}
                aria-describedby={
                  fieldState.error || roleOptions.length === 0
                    ? getFieldMessageId(FIELD_ID.role)
                    : undefined
                }
                className={styles.select}
              />
            </Field>
          )}
        />
      </div>

      <Controller
        name="position"
        control={control}
        render={({ field }) => (
          <Field label="직급" htmlFor={FIELD_ID.position}>
            <Select
              id={FIELD_ID.position}
              value={field.value ?? ''}
              onValueChange={field.onChange}
              options={POSITION_SELECT_OPTIONS}
              placeholder="직급 선택"
              className={styles.select}
            />
          </Field>
        )}
      />

      {error && !fieldError && (
        <p role="alert" className={modalStyles.error}>
          {getCreateUserErrorMessage(error)}
        </p>
      )}

      <div className={styles.actions}>
        <Button
          type="button"
          variant="secondary"
          size="medium"
          onClick={onCancel}
          disabled={isPending}
        >
          취소
        </Button>
        <Button type="submit" size="medium" isLoading={isPending}>
          등록
        </Button>
      </div>
    </form>
  )
}
