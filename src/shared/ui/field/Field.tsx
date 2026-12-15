import type { ReactNode } from 'react'
import * as styles from './Field.css'
import { getFieldMessageId } from './getFieldMessageId'

type Props = {
  label: string
  // 라벨과 연결할 입력 요소의 id (Input, Select 트리거)
  htmlFor: string
  // 입력 규칙 안내 => 오류가 있으면 오류 문구로 바뀜
  hint?: string
  error?: string
  // 필수 칸이면 라벨 옆에 * 표시
  isRequired?: boolean
  children: ReactNode
}

// 라벨 + 입력 요소 + 안내 또는 오류 문구
// Input, Select 등 어떤 입력 요소든 같은 모양의 라벨과 문구를 붙일 때 사용
export default function Field({ label, htmlFor, hint, error, isRequired, children }: Props) {
  const message = error ?? hint

  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
        {/* 화면 읽기 프로그램은 입력 요소의 required로 필수를 알려서 *는 읽지 않음 */}
        {isRequired && (
          <span className={styles.required} aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {message && (
        <p id={getFieldMessageId(htmlFor)} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  )
}
