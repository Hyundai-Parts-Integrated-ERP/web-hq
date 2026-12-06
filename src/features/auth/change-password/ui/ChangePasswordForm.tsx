import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { getChangePasswordErrorMessage } from '../model/errorMessage'
import { changePasswordSchema, type ChangePasswordFormValue } from '../model/schema'
import { useChangePassword } from '../model/useChangePassword'
import * as styles from './ChangePasswordForm.css'

export default function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ChangePasswordFormValue>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  // 확인 칸은 화면 검사용이라 서버에는 보내지 않는 방향으로
  const { mutate, isPending, isError, error } = useChangePassword()
  const onSubmit = ({ currentPassword, newPassword }: ChangePasswordFormValue) =>
    mutate({ currentPassword, newPassword })
  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Input
        label="현재(임시) 비밀번호"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <Input
        label="새 비밀번호"
        type="password"
        placeholder="영문, 숫자 포함 8자 이상"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <Input
        label="새 비밀번호 확인"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      {isError && (
        <p role="alert" className={styles.serverError}>
          {getChangePasswordErrorMessage(error)}
        </p>
      )}

      <Button type="submit" disabled={!isValid} isLoading={isPending}>
        변경하고 시작하기
      </Button>
    </form>
  )
}
