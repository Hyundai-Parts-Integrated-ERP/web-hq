import { type ComponentProps, useId, useState } from 'react'
import eyeIcon from '../../assets/icons/line/eye.svg'
import * as styles from './Input.css'

type Props = ComponentProps<'input'> & {
  label: string
  error?: string
}

export default function Input({ label, error, id, type = 'text', ...props }: Props) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  const isPassword = type === 'password'
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>

      <div className={styles.inputWrapper}>
        <input
          id={inputId}
          type={isPassword && isVisible ? 'text' : type}
          className={styles.input}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setIsVisible((prev) => !prev)}
            aria-label={isVisible ? '비밀번호 숨기기' : '비밀번호 보기'}
            aria-pressed={isVisible}
          >
            <img src={eyeIcon} alt="" width={20} height={20} />
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
