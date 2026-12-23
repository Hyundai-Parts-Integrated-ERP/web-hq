import { Button } from '@/shared/ui/button'
import * as styles from './ErrorFallback.css'

// 화면을 그리다 오류가 나면 하얀 화면 대신 보여 줌 (오류는 Sentry로 보냄)
// 라우터 안 오류(errorElement)와 라우터 밖 오류(App의 ErrorBoundary)에서 같이 씀
export default function ErrorFallback() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>문제가 발생했습니다.</h1>
      <Button size="medium" onClick={() => window.location.reload()}>
        새로고침
      </Button>
    </main>
  )
}
