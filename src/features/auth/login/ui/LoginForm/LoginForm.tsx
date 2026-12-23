import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { getLoginErrorMessage } from '../../model/errorMessage'
import { loginFormSchema, type LoginFormValues } from '../../model/schema'
import { useLogin } from '../../model/useLogin'
import * as styles from './LoginForm.css'

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { employeeNumber: '', password: '' },
  })
  const { mutate, isPending, isError, error } = useLogin()

  const onSubmit = (values: LoginFormValues) => mutate(values)

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Input
        label="사번"
        placeholder="예: HQ001"
        autoComplete="username"
        error={errors.employeeNumber?.message}
        {...register('employeeNumber')}
      />
      <Input
        label="비밀번호"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />

      {isError && (
        <p role="alert" className={styles.serverError}>
          {getLoginErrorMessage(error)}
        </p>
      )}
      <Button type="submit" variant="navy" isLoading={isPending}>
        로그인
      </Button>
    </form>
  )
}
