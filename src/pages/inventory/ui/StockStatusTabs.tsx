import { Tabs as RadixTabs } from 'radix-ui'
import { pointerFocusProps } from '@/shared/lib'
import { STOCK_STATUS_LABEL, STOCK_STATUSES } from '../model/constants'
import { formatQuantity } from '../model/format'
import type { StockListQuery, StockStatus } from '../model/types'
import { useStockStatusCounts } from '../model/useStockStatusCounts'
import * as styles from './InventoryPage/InventoryPage.css'

const ALL = 'ALL'

type Props = {
  query: StockListQuery // 지금 표 조건 (숫자는 상태만 빼고 같은 조건으로 셈)
  status: StockStatus | undefined
  onStatusChange: (status: StockStatus | undefined) => void
}

// 표 위 상태 탭: 전체 | 정상 | 부족 | 없음 + 줄 수 (목록 화면에서 흔한 방식)
// 탭을 바꾸면 상태 필터만 바뀌고 검색어, 창고는 유지
// 표는 탭 내용이 아니라 같은 카드에 그대로 있어서 Radix Tabs는 목록(List)만 씀
export default function StockStatusTabs({ query, status, onStatusChange }: Props) {
  const { counts, total } = useStockStatusCounts(query)
  const items = [
    { value: ALL, label: '전체', count: total },
    ...STOCK_STATUSES.map((value) => ({
      value,
      label: STOCK_STATUS_LABEL[value],
      count: counts[value],
    })),
  ]

  return (
    <RadixTabs.Root
      value={status ?? ALL}
      onValueChange={(value) => onStatusChange(value === ALL ? undefined : (value as StockStatus))}
      activationMode="manual" // 방향키로 옮기기만 하고 Enter, Space로 고름 => 탭마다 목록을 다시 받지 않게
    >
      <RadixTabs.List className={styles.statusTabs} aria-label="재고 상태">
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className={styles.statusTab}
            {...pointerFocusProps}
          >
            {item.label}
            {/* 받기 전에는 숫자를 비워 둠 => 0으로 잘못 보이지 않게 */}
            <span className={styles.statusTabCount}>
              {item.count === undefined ? '' : formatQuantity(item.count)}
            </span>
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
    </RadixTabs.Root>
  )
}
