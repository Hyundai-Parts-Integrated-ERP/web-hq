import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import * as styles from './TemporaryPassword.css'

const COPIED_FEEDBACK_MS = 2000

type Props = {
  password: string
  onClose: () => void
}

// 임시 비밀번호 표시 + 복사 (비밀번호 재발급, 사용자 등록에서 같이 씀)
// 감싸는 모달에 resultContent를 붙여 왼쪽 정렬로
export default function TemporaryPassword({ password, onClose }: Props) {
  const [isCopied, setIsCopied] = useState(false)
  const [isCopyFailed, setIsCopyFailed] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setIsCopyFailed(false)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS)
    } catch {
      // 브라우저가 클립보드 접근을 막은 경우(권한 거부, https가 아닌 주소 등)
      setIsCopyFailed(true)
    }
  }

  // 위에서 아래로: 라벨 + 칸(오른쪽 복사) => 안내 문단 => 꽉 찬 확인 버튼
  return (
    <div className={styles.body}>
      <div className={styles.field}>
        <span className={styles.label}>임시 비밀번호</span>
        <div className={styles.passwordBox}>
          <span className={styles.password}>{password}</span>
          <button
            type="button"
            className={isCopied ? `${styles.copyButton} ${styles.copied}` : styles.copyButton}
            onClick={handleCopy}
          >
            {isCopied ? '복사됨' : '복사'}
          </button>
        </div>
      </div>
      {isCopyFailed && (
        <p role="alert" className={styles.error}>
          복사하지 못했습니다. 비밀번호를 눌러 전체 선택한 뒤 직접 복사해 주세요.
        </p>
      )}
      <p className={styles.notice}>첫 로그인시, 새 비밀번호로 변경해주세요.</p>
      <Button onClick={onClose}>확인</Button>
    </div>
  )
}
