import type { ReactNode } from 'react'
import { Tooltip as RadixTooltip } from 'radix-ui'
import * as styles from './Tooltip.css'

const OPEN_DELAY_MS = 150 // 브라우저 기본 툴팁(title)은 1초 가까이 걸려서 짧게
const SIDE_OFFSET_PX = 6

type Props = {
  content: string
  children: ReactNode
}

// 마우스를 올리거나 키보드로 포커스하면 바로 뜨는 작은 설명 (표의 날짜 => 시각까지 등)
// 감싼 내용은 키보드로도 닿도록 포커스 가능한 span으로 둠
export default function Tooltip({ content, children }: Props) {
  return (
    <RadixTooltip.Provider delayDuration={OPEN_DELAY_MS}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>
          <span className={styles.trigger} tabIndex={0}>
            {children}
          </span>
        </RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content className={styles.content} sideOffset={SIDE_OFFSET_PX}>
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  )
}
