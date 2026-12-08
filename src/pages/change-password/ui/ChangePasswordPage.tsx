import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChangePasswordForm } from '@/features/auth/change-password'
import { LogoutButton, useLogout } from '@/features/auth/logout'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import * as styles from './ChangePasswordPage.css'

export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const [isReloginRequired, setIsReloginRequired] = useState(false)
  const { mutate: logout, isPending } = useLogout()

  // 자동 로그인까지 되면 바로 대시보드, 자동 로그인만 실패하면 다시 로그인 안내
  const handleSuccess = (isSignedIn: boolean) => {
    if (isSignedIn) navigate(ROUTES.home, { replace: true })
    else setIsReloginRequired(true)
  }

  if (isReloginRequired) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <Logo />
          <div className={styles.header}>
            <h1 className={styles.title}>비밀번호가 변경되었어요.</h1>
            <p className={styles.description}>새 비밀번호로 다시 로그인해 주세요.</p>
          </div>
          <Button onClick={() => logout()} isLoading={isPending}>
            다시 로그인
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Logo />
        <div className={styles.header}>
          <h1 className={styles.title}>비밀번호를 변경해주세요.</h1>
          <p className={styles.description}>
            보안을 위해 첫 로그인 시 비밀번호 변경이 필요합니다. 새 비밀번호를 설정해 주세요.
          </p>
        </div>

        <ChangePasswordForm mode="first" onSuccess={handleSuccess} />
        <LogoutButton />
      </div>
    </main>
  )
}
