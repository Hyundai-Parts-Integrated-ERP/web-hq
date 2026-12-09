import { useId, type ComponentProps, type ReactNode } from 'react'
import { Checkbox as RadixCheckbox } from 'radix-ui'
import checkIcon from '../../assets/icons/line/check.svg'
import * as styles from './Checkbox.css'

const CHECK_ICON_SIZE_PX = 14

type Props = Omit<ComponentProps<typeof RadixCheckbox.Root>, 'children'> & {
  /** 옆에 보이는 글자. 표의 전체 선택처럼 글자가 없으면 aria-label을 넘김 */
  label?: ReactNode
}

/** 키보드 조작(Space)과 체크 상태 읽어 주기는 Radix Checkbox가 처리 */
export default function Checkbox({ label, id, className, ...props }: Props) {
  const autoId = useId()
  const checkboxId = id ?? autoId

  return (
    <div className={className ? `${styles.field} ${className}` : styles.field}>
      <RadixCheckbox.Root id={checkboxId} className={styles.box} {...props}>
        <RadixCheckbox.Indicator className={styles.indicator}>
          {/* 선택: 체크 표시 / 부분 선택(indeterminate): 가로 막대 — 어느 쪽을 보일지는 CSS가 data-state로 정함 */}
          <img
            src={checkIcon}
            alt=""
            width={CHECK_ICON_SIZE_PX}
            height={CHECK_ICON_SIZE_PX}
            className={styles.checkMark}
          />
          <span className={styles.dash} />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {label && (
        <label htmlFor={checkboxId} className={styles.label}>
          {label}
        </label>
      )}
    </div>
  )
}
