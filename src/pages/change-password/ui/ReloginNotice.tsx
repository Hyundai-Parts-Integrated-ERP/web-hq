import { useLogout } from '@/features/auth/logout'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import * as styles from './ChangePasswordPage/ChangePasswordPage.css'

// 비밀번호는 바뀌었지만 자동 로그인에 실패했을 때 보여주는 화면
export default function ReloginNotice() {
  const { mutate: logout, isPending } = useLogout()

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Logo />
        <div className={styles.header}>
          <h1 className={styles.title}>비밀번호가 변경되었습니다.</h1>
          <p className={styles.description}>새 비밀번호로 다시 로그인해 주세요.</p>
        </div>
        <Button onClick={() => logout()} isLoading={isPending}>
          다시 로그인
        </Button>
      </div>
    </main>
  )
}
