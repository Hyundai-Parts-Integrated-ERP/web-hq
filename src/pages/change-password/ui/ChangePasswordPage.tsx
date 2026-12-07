import { Logo } from '@/shared/ui/logo'
import { ChangePasswordForm } from '@/features/auth/change-password'
import * as styles from './ChangePasswordPage.css'
import { LogoutButton } from '@/features/auth/logout'

export default function ChangePasswordPage() {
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

        <ChangePasswordForm />
        <LogoutButton />
      </div>
    </main>
  )
}
