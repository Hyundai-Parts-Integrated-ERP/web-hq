import { type ComponentProps, useId, useState } from 'react'
import eyeIcon from '../../assets/icons/line/eye.svg'
import { Field, getFieldMessageId } from '../field'
import * as styles from './Input.css'

type Props = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
  suffix?: string // 입력 칸 안 오른쪽 끝에 붙는 단위 (원, EA 등)
}

export default function Input({ label, hint, error, suffix, id, type = 'text', ...props }: Props) {
  const autoId = useId()
  const inputId = id ?? autoId

  const isPassword = type === 'password'
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} isRequired={props.required}>
      <div className={styles.inputWrapper}>
        <input
          id={inputId}
          type={isPassword && isVisible ? 'text' : type}
          className={styles.input}
          aria-invalid={!!error}
          aria-describedby={error || hint ? getFieldMessageId(inputId) : undefined}
          {...props}
        />
        {suffix && (
          <span className={styles.suffix} aria-hidden>
            {suffix}
          </span>
        )}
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
    </Field>
  )
}
