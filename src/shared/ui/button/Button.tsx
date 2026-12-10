import type { ComponentProps } from 'react'
import * as styles from './Button.css'

export type ButtonVariant = keyof typeof styles.button
export type ButtonSize = keyof typeof styles.size

type Props = ComponentProps<'button'> & {
  /** 버튼 종류. 기본은 파란 주 행동 버튼 */
  variant?: ButtonVariant
  /** 버튼 크기. 기본은 폭을 꽉 채우는 large */
  size?: ButtonSize
  /** true면 버튼을 비활성화하고 "처리 중..."을 표시 (중복 요청 방지) */
  isLoading?: boolean
}

export default function Button({
  variant = 'primary',
  size = 'large',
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
      className={[styles.button[variant], styles.size[size], className].filter(Boolean).join(' ')}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? '처리 중...' : children}
    </button>
  )
}
