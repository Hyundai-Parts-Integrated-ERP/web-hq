import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { type FocusEvent, useState } from 'react'
import { Controller, type DefaultValues, useForm, useWatch } from 'react-hook-form'
import { ROLE_LABEL } from '@/entities/session'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { formatDate, formatDateTime } from '@/shared/lib'
import { Avatar } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Drawer } from '@/shared/ui/drawer'
import { Field, getFieldMessageId } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { LeaveConfirmModal } from '@/shared/ui/modal'
import { Select } from '@/shared/ui/select'
import { userDetailQueryOptions } from '../../api/usersQuery'
import { POSITION_OPTIONS, STATUS_LABEL, STATUS_TONE } from '../../model/constants'
import { toTenancyRequest } from '../../model/createUserSchema'
import { getUpdateUserErrorMessage, getUpdateUserFieldError } from '../../model/errorMessage'
import {
  getRoleOptions,
  POSITION_SELECT_OPTIONS,
  TENANCY_SELECT_OPTIONS,
} from '../../model/selectOptions'
import type { AdminUserDetail } from '../../model/types'
import { updateUserSchema, type UpdateUserFormValue } from '../../model/updateUserSchema'
import { useUpdateUser } from '../../model/useUpdateUser'
import type { UserRowAction } from '../UserRowMenu/UserRowMenu'
import * as styles from './UserDetailDrawer.css'

const BUTTON_ICON_SIZE_PX = 16
const FORM_ID = 'user-detail-form' // 아래 버튼 줄의 저장 버튼을 폼과 연결

// 칸 id: 라벨, 안내 문구와 연결
const FIELD_ID = {
  tenancyCode: 'user-detail-tenancy',
  role: 'user-detail-role',
  position: 'user-detail-position',
} as const

// 서랍에서 고를 수 있는 계정 관리 동작 (상세는 이미 열려 있어서 제외)
type AccountAction = Exclude<UserRowAction, 'detail'>

type Props = {
  employeeNumber: string
  onClose: () => void
  onAccountAction: (action: AccountAction, user: AdminUserDetail) => void
}

// 사용자 상세 서랍: 상세를 보면서 바로 수정까지 하는 화면 (저장 / 취소)
// 열려 있을 때만 그려짐 => 닫으면 입력값이 사라짐
export default function UserDetailDrawer({ employeeNumber, onClose, onAccountAction }: Props) {
  const { data: user, isError } = useQuery(userDetailQueryOptions(employeeNumber))
  // 불러오는 중 서랍과 폼 서랍이 같이 씀 => 서랍이 바뀌어도 열기 직전 포커스 위치(누른 줄, 행 메뉴)를 그대로 기억
  const [returnFocusTo, setReturnFocusTo] = useState<HTMLElement | null>(null)
  const returnFocus = { returnFocusTo, onReturnFocusToChange: setReturnFocusTo }

  // 상세를 받기 전에는 불러오는 중 / 실패 문구만 보여줌 => 고칠 칸이 없어서 확인 없이 바로 닫힘
  if (!user) {
    return (
      <Drawer open onOpenChange={(open) => !open && onClose()} title="사용자 상세" {...returnFocus}>
        <p className={styles.message}>
          {isError ? '사용자 정보를 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Drawer>
    )
  }

  // 상세를 받은 뒤에 폼을 그림 => 받은 값으로 폼의 처음 값을 정함
  // 정지 등으로 상세를 다시 받아도 폼은 새로 만들지 않아서 고치던 칸은 그대로 유지
  return (
    <UserDetailForm
      user={user}
      onClose={onClose}
      onAccountAction={onAccountAction}
      returnFocus={returnFocus}
    />
  )
}

// 상세 => 폼 처음 값 (관리자는 역할을 고를 수 없어서 비워 둠, 화면에는 관리자로 표시)
function toFormValue(user: AdminUserDetail): DefaultValues<UpdateUserFormValue> {
  return {
    name: user.name,
    email: user.email,
    tenancyCode: user.tenancyCode,
    role: user.role === 'ADMIN' ? undefined : user.role,
    position: user.position ?? undefined,
  }
}

// 폼 값 => 서버 요청 (소속 이름, 근무 형태는 고른 소속으로 채움)
function toRequest(employeeNumber: string, { position, ...value }: UpdateUserFormValue) {
  return {
    ...value,
    ...toTenancyRequest(value.tenancyCode),
    employeeNumber,
    position: position || undefined,
  }
}

type UserDetailFormProps = Omit<Props, 'employeeNumber'> & {
  user: AdminUserDetail // 최신 상세 (이름, 상태 배지, 계정 관리 버튼은 해당 값으로 그림)
  // 닫을 때 돌아갈 곳 (불러오는 중 서랍과 같이 씀)
  returnFocus: {
    returnFocusTo: HTMLElement | null
    onReturnFocusToChange: (element: HTMLElement) => void
  }
}

function UserDetailForm({ user, onClose, onAccountAction, returnFocus }: UserDetailFormProps) {
  const { mutate, isPending: isSaving, error: saveError } = useUpdateUser(onClose)

  const isAdmin = user.role === 'ADMIN'
  const isSuspended = user.status === 'SUSPENDED'

  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    getFieldState,
    formState: { errors, isDirty },
  } = useForm<UpdateUserFormValue>({
    resolver: zodResolver(updateUserSchema),
    // 빈 칸은 저장할 때 검사, 한 번 저장을 누른 뒤에는 입력할 때마다 다시 검사 (사용자 추가 모달과 같음)
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: toFormValue(user),
  })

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

  // 글자 입력 칸 연결 (사용자 추가 모달과 같은 검사 시점)
  // - 값을 넣고 칸을 떠나면 바로 검사, 빈 칸은 저장할 때 검사
  // - 오류가 난 칸은 입력할 때마다 다시 검사 => 고치는 즉시 오류가 사라짐
  const registerText = (name: 'name' | 'email') =>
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
  // 관리자는 역할을 바꿀 수 없음 => 현재 역할만 보여줌
  const roleOptions = isAdmin
    ? [{ value: 'ADMIN', label: ROLE_LABEL.ADMIN }]
    : getRoleOptions(tenancyCode)

  // 역할 칸에 보일 값: 관리자는 관리자로, 고를 수 없는 역할은 빈칸(역할 선택)으로 표시
  const getRoleValue = (role: string | undefined) => {
    if (isAdmin) return 'ADMIN'
    return roleOptions.some((option) => option.value === role) ? role : ''
  }

  // 직급 목록에 없는 직급(예전 값 등)도 빈칸이 아닌 현재 값으로 보이도록 목록에 추가
  const positionOptions =
    user.position && !POSITION_OPTIONS.includes(user.position)
      ? [...POSITION_SELECT_OPTIONS, { value: user.position, label: user.position }]
      : POSITION_SELECT_OPTIONS

  // 이메일 중복은 칸 아래, 나머지 오류는 아래 버튼 줄 왼쪽에 표시
  const fieldError = saveError ? getUpdateUserFieldError(saveError) : undefined
  const footerError = saveError && !fieldError ? getUpdateUserErrorMessage(saveError) : undefined

  const handleSave = handleSubmit((value) =>
    mutate(toRequest(user.employeeNumber, value), {
      onError: (error) => {
        const matched = getUpdateUserFieldError(error)
        if (matched) setError(matched.field, { message: matched.message }, { shouldFocus: true })
      },
    }),
  )

  return (
    <>
      <Drawer
        open
        onOpenChange={handleOpenChange}
        title={user.name}
        {...returnFocus}
        titleAddon={<Badge tone={STATUS_TONE[user.status]}>{STATUS_LABEL[user.status]}</Badge>}
        footer={
          <>
            {footerError && (
              <p role="alert" className={styles.error}>
                {footerError}
              </p>
            )}
            <Button
              variant="secondary"
              size="medium"
              onClick={() => handleOpenChange(false)}
              disabled={isSaving}
            >
              취소
            </Button>
            {/* 고친 칸이 없으면 저장할 내용이 없음 => 비활성 */}
            <Button
              type="submit"
              form={FORM_ID}
              size="medium"
              isLoading={isSaving}
              disabled={isAdmin || !isDirty}
            >
              저장
            </Button>
          </>
        }
      >
        <div className={styles.summary}>
          <Avatar size="large" />
          <div className={styles.summaryText}>
            <p className={styles.summaryTitle}>
              {user.employeeNumber}
              {user.position && ` · ${user.position}`}
            </p>
            {/* 가입일, 마지막 로그인을 한 줄씩, 이름과 날짜는 " · "로 나눔 (위 사번 · 직급과 같은 구분) */}
            <p className={styles.summaryMeta}>가입일 · {formatDate(user.createdAt)}</p>
            <p className={styles.summaryMeta}>마지막 로그인 · {formatDateTime(user.lastLoginAt)}</p>
          </div>
        </div>

        <form id={FORM_ID} onSubmit={handleSave} noValidate>
          {/* 관리자 계정은 서버가 수정을 막음 => fieldset disabled로 안의 칸, 버튼을 한 번에 막음 */}
          {/* 저장 중에도 막음 => 이미 보낸 요청에 안 들어가는 값을 고치다가 서랍이 닫히며 사라지는 것을 방지 */}
          <fieldset className={styles.form} disabled={isAdmin || isSaving}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>기본 정보</h3>
              <Input label="사번" value={user.employeeNumber} disabled readOnly />
              <div className={styles.row}>
                <Input
                  label="이름"
                  required
                  autoComplete="off"
                  error={errors.name?.message}
                  {...registerText('name')}
                />
                <Controller
                  name="position"
                  control={control}
                  render={({ field }) => (
                    <Field label="직급" htmlFor={FIELD_ID.position}>
                      <Select
                        id={FIELD_ID.position}
                        value={field.value ?? ''}
                        onValueChange={field.onChange}
                        options={positionOptions}
                        placeholder="직급 선택"
                        className={styles.select}
                      />
                    </Field>
                  )}
                />
              </div>
              <Input
                label="이메일"
                required
                type="email"
                autoComplete="off"
                error={errors.email?.message}
                {...registerText('email')}
              />
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>소속 · 역할</h3>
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
                        onValueChange={field.onChange}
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
                    // 소속을 바꿔서 현재 역할을 고를 수 없으면 빈칸(역할 선택)으로 보임
                    // => 원래 소속을 다시 고르면 원래 역할이 그대로 보이고, 빈칸으로 저장하면 소속, 역할 불일치 오류 표시
                    <Field
                      label="역할"
                      htmlFor={FIELD_ID.role}
                      error={fieldState.error?.message}
                      isRequired
                    >
                      <Select
                        id={FIELD_ID.role}
                        value={getRoleValue(field.value)}
                        onValueChange={field.onChange}
                        options={roleOptions}
                        placeholder="역할 선택"
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? getFieldMessageId(FIELD_ID.role) : undefined
                        }
                        className={styles.select}
                      />
                    </Field>
                  )}
                />
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>계정 관리</h3>
              <div className={styles.accountActions}>
                {/* 정지된 사용자는 재발급 불가 (서버 규칙) => 정지 해제 후 사용 가능 */}
                <Button
                  variant="secondary"
                  size="medium"
                  onClick={() => onAccountAction('resetPassword', user)}
                  disabled={isSuspended}
                >
                  <img
                    src={refreshIcon}
                    alt=""
                    width={BUTTON_ICON_SIZE_PX}
                    height={BUTTON_ICON_SIZE_PX}
                    className={styles.buttonIcon}
                  />
                  비밀번호 초기화
                </Button>
                {isSuspended ? (
                  // 계정 정지와 같은 자리, 같은 모양에서 색만 바뀌도록 primaryWeak 사용
                  <Button
                    variant="primaryWeak"
                    size="medium"
                    onClick={() => onAccountAction('activate', user)}
                  >
                    정지 해제
                  </Button>
                ) : (
                  <Button
                    variant="dangerWeak"
                    size="medium"
                    onClick={() => onAccountAction('suspend', user)}
                  >
                    계정 정지
                  </Button>
                )}
              </div>
            </section>
          </fieldset>
        </form>
      </Drawer>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
