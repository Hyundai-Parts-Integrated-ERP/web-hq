import type { ComponentProps } from 'react'
import * as styles from './Button.css'

export type ButtonVariant = keyof typeof styles.button

type Props = ComponentProps<'button'> & {
  /** 버튼 종류. 기본은 파란 주 행동 버튼 */
  variant?: ButtonVariant
  /** true면 버튼을 비활성화하고 "처리 중..."을 표시 (중복 요청 방지) */
  isLoading?: boolean
}

export default function Button({
  variant = 'primary',
  // HTML 기본값은 submit이라, 폼 안의 아무 버튼이나 눌러도 제출되는 걸 막음
  type = 'button',
  disabled,
  isLoading = false,
  className,
  children,
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={className ? `${styles.button[variant]} ${className}` : styles.button[variant]}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? '처리 중...' : children}
    </button>
  )
}
