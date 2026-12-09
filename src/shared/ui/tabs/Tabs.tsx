import type { ReactNode } from 'react'
import { Tabs as RadixTabs } from 'radix-ui'
import * as styles from './Tabs.css'

export type TabItem = {
  value: string
  label: string
  /** 탭 옆 숫자 (예: 승인 대기 건수). 없으면 숫자를 숨김 */
  count?: number
}

type Props = {
  items: TabItem[]
  value: string
  onValueChange: (value: string) => void
  /** 선택된 탭의 내용 */
  children: ReactNode
  className?: string
}

/** 방향키로 탭 이동, 탭과 내용 연결(aria)은 Radix Tabs가 처리 */
export default function Tabs({ items, value, onValueChange, children, className }: Props) {
  return (
    <RadixTabs.Root value={value} onValueChange={onValueChange} className={className}>
      <RadixTabs.List className={styles.list}>
        {items.map((item) => (
          <RadixTabs.Trigger key={item.value} value={item.value} className={styles.trigger}>
            {item.label}
            {item.count !== undefined && <span className={styles.count}>{item.count}</span>}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {/* 내용은 선택된 탭 하나만 그림 */}
      <RadixTabs.Content value={value} className={styles.content}>
        {children}
      </RadixTabs.Content>
    </RadixTabs.Root>
  )
}
