import { LoginForm } from '@/features/auth/login'
import infoIcon from '@/shared/assets/icons/line/info.svg'
import { Logo } from '@/shared/ui/logo'
import * as styles from './LoginPage.css'

export default function LoginPage() {
  return (
    <div className={styles.page}>
      <aside className={styles.brandPanel}>
        <Logo color="white" />
      </aside>

      <main className={styles.formArea}>
        <div className={styles.formBox}>
          <div className={styles.header}>
            <h1 className={styles.title}>로그인</h1>
            <p className={styles.description}>사번과 비밀번호를 입력해 주세요.</p>
          </div>

          <LoginForm />

          <p className={styles.help}>
            <img src={infoIcon} alt="" width={16} height={16} />
            비밀번호를 잊었다면 시스템 관리자에게 문의하세요.
          </p>
        </div>
      </main>
    </div>
  )
}
