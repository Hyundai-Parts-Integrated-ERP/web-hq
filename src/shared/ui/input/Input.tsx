import { type ComponentProps, useId, useState } from 'react'
import eyeIcon from '../../assets/icons/line/eye.svg'
import { Field, getFieldMessageId } from '../field'
import * as styles from './Input.css'

type Props = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
  suffix?: string // 입력 칸 안 오른쪽 끝에 붙는 단위 (원, EA 등)
  prefix?: string // 입력 칸 안 왼쪽에 고정된 글자 (WH-BR- 등), 값에는 들어가지 않음
}

export default function Input({
  label,
  hint,
  error,
  suffix,
  prefix,
  id,
  type = 'text',
  ...props
}: Props) {
  const autoId = useId()
  const inputId = id ?? autoId

  // 단위(원, EA), 고정 앞글자(WH-BR-)는 화면 읽기 프로그램에서 입력 칸 설명으로 읽음 => 라벨만 읽히지 않게
  const suffixId = `${inputId}-suffix`
  const prefixId = `${inputId}-prefix`
  const describedBy =
    [
      error || hint ? getFieldMessageId(inputId) : undefined,
      prefix ? prefixId : undefined,
      suffix ? suffixId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined

  const isPassword = type === 'password'
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} isRequired={props.required}>
      <div className={prefix ? styles.prefixWrapper : styles.inputWrapper}>
        {prefix && (
          // 앞글자를 눌러도 입력 칸에 커서가 가게 함
          <span
            id={prefixId}
            className={styles.prefix}
            onMouseDown={(event) => {
              event.preventDefault()
              event.currentTarget.parentElement?.querySelector('input')?.focus()
            }}
          >
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          type={isPassword && isVisible ? 'text' : type}
          className={prefix ? styles.prefixedInput : styles.input}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...props}
        />
        {suffix && (
          <span id={suffixId} className={styles.suffix}>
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
