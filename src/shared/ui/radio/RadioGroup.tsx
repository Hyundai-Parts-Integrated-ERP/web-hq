import { useId, type ComponentProps } from 'react'
import { RadioGroup as RadixRadioGroup } from 'radix-ui'
import * as styles from './RadioGroup.css'

export type RadioOption = {
  value: string
  label: string
  disabled?: boolean
}

type Props = Omit<ComponentProps<typeof RadixRadioGroup.Root>, 'children'> & {
  options: RadioOption[]
}

/** 방향키로 선택을 옮기는 동작은 Radix RadioGroup이 처리 */
export default function RadioGroup({ options, className, ...props }: Props) {
  const groupId = useId()

  return (
    <RadixRadioGroup.Root
      className={className ? `${styles.group} ${className}` : styles.group}
      {...props}
    >
      {options.map((option) => {
        const itemId = `${groupId}-${option.value}`
        return (
          <div key={option.value} className={styles.field}>
            <RadixRadioGroup.Item
              id={itemId}
              value={option.value}
              disabled={option.disabled}
              className={styles.circle}
            >
              <RadixRadioGroup.Indicator className={styles.dot} />
            </RadixRadioGroup.Item>
            <label htmlFor={itemId} className={styles.label}>
              {option.label}
            </label>
          </div>
        )
      })}
    </RadixRadioGroup.Root>
  )
}
