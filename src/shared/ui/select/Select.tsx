import type { ComponentProps } from 'react'
import { Select as RadixSelect } from 'radix-ui'
import downIcon from '../../assets/icons/line/down.svg'
import * as styles from './Select.css'

const ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

export type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

type Props = Omit<ComponentProps<typeof RadixSelect.Root>, 'children'> & {
  options: SelectOption[]
  /** 아무것도 고르지 않았을 때 보이는 글자 */
  placeholder?: string
  /** 글자 앞에 붙는 아이콘 (예: 폴더, 창고) */
  icon?: string
  /** <label htmlFor>로 화면의 라벨과 연결할 때 트리거 버튼에 붙는 id */
  id?: string
  /** 화면에 label이 없을 때 읽어 줄 이름 (예: '역할 필터') */
  'aria-label'?: string
  /** 화면에 보이는 다른 글자를 이름으로 읽게 할 때 그 요소의 id */
  'aria-labelledby'?: string
  /** 오류가 있으면 빨간 테두리 + 화면 읽기 프로그램에 알림 */
  'aria-invalid'?: boolean
  /** 안내, 오류 문구의 id (Field의 getFieldMessageId) */
  'aria-describedby'?: string
  className?: string
}

/** 키보드 이동, 바깥 클릭 닫기, 선택 항목 읽어 주기는 Radix Select가 처리 */
export default function Select({
  options,
  placeholder = '선택',
  icon,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
  className,
  ...props
}: Props) {
  return (
    <RadixSelect.Root {...props}>
      <RadixSelect.Trigger
        className={className ? `${styles.trigger} ${className}` : styles.trigger}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
      >
        {icon && <img src={icon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />}
        <span className={styles.value}>
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon className={styles.chevron}>
          <img src={downIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal>
        <RadixSelect.Content
          className={styles.content}
          position="popper"
          sideOffset={MENU_OFFSET_PX}
        >
          <RadixSelect.Viewport>
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={styles.item}
              >
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
