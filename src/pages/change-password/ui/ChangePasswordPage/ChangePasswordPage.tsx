import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChangePasswordForm, useIsChangingPassword } from '@/features/auth/change-password'
import { LogoutButton } from '@/features/auth/logout'
import { ROUTES } from '@/shared/config'
import { Logo } from '@/shared/ui/logo'
import ReloginNotice from '../ReloginNotice'
import * as styles from './ChangePasswordPage.css'

export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const [isReloginRequired, setIsReloginRequired] = useState(false)
  const isChangingPassword = useIsChangingPassword()

  // 자동 로그인까지 되면 바로 대시보드, 자동 로그인만 실패하면 다시 로그인 안내
  const handleSuccess = (isSignedIn: boolean) => {
    if (isSignedIn) navigate(ROUTES.home, { replace: true })
    else setIsReloginRequired(true)
  }

  if (isReloginRequired) return <ReloginNotice />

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
        {/* 변경 중에 로그아웃하면 늦게 온 자동 로그인 응답이 세션을 되살릴 수 있어서 막음 */}
        <LogoutButton disabled={isChangingPassword} />
      </div>
    </main>
  )
}
