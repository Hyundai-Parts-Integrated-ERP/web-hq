import { type ComponentProps, useId } from 'react'
import { Field, getFieldMessageId } from '../field'
import * as styles from './Textarea.css'

type Props = ComponentProps<'textarea'> & {
  label: string
  hint?: string
  error?: string
}

// 여러 줄 입력 칸 (설명, 메모): 라벨, 안내, 오류 연결은 Input과 같음
export default function Textarea({ label, hint, error, id, ...props }: Props) {
  const autoId = useId()
  const textareaId = id ?? autoId

  return (
    <Field label={label} htmlFor={textareaId} hint={hint} error={error} isRequired={props.required}>
      <textarea
        id={textareaId}
        className={styles.textarea}
        aria-invalid={!!error}
        aria-describedby={error || hint ? getFieldMessageId(textareaId) : undefined}
        {...props}
      />
    </Field>
  )
}
