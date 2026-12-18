import { Tabs as RadixTabs } from 'radix-ui'
import { pointerFocusProps } from '@/shared/lib'
import { DEFAULT_STATUS, SALES_ORDER_STATUSES, STATUS_LABEL } from '../model/constants'
import { formatCount } from '../model/format'
import type { SalesOrderSearchParams } from '../model/types'
import { useSalesOrderStatusCounts } from '../model/useSalesOrderStatusCounts'
import * as styles from './SalesOrdersPage/SalesOrdersPage.css'

type Props = {
  params: SalesOrderSearchParams // 지금 표 조건 (숫자는 상태만 빼고 같은 조건으로 셈)
  enabled: boolean // 기간이 거꾸로면 숫자도 받지 않음
  onStatusChange: (status: string | undefined) => void
}

// 표 위 상태 탭: 전체 | 승인 대기 | 입고 대기 | 지연 | 입고 완료 | 거절 | 취소 + 건수 (구매 주문과 같은 구성)
// 탭을 바꾸면 상태 필터만 바뀌고 검색어, 지점, 긴급도, 기간은 유지
export default function SalesOrderStatusTabs({ params, enabled, onStatusChange }: Props) {
  const { counts, total, delayed } = useSalesOrderStatusCounts(params, enabled)
  const items = [
    { value: DEFAULT_STATUS, label: '전체', count: total },
    ...SALES_ORDER_STATUSES.flatMap((value) => {
      const item = { value, label: STATUS_LABEL[value], count: counts[value] }
      // 지연은 입고 대기 바로 뒤 (입고 대기 중 도착 희망일이 지난 건)
      return value === 'APPROVED'
        ? [item, { value: 'DELAYED', label: '지연', count: delayed }]
        : [item]
    }),
  ]

  return (
    <RadixTabs.Root
      value={params.status}
      // 기본값이 "전체"라 전체를 고르면 주소에서 지움
      onValueChange={(value) => onStatusChange(value === DEFAULT_STATUS ? undefined : value)}
      activationMode="manual" // 방향키로 옮기기만 하고 Enter, Space로 고름 => 탭마다 목록을 다시 받지 않게
    >
      <RadixTabs.List className={styles.statusTabs} aria-label="지점 발주 상태">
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
              {item.count === undefined ? '' : formatCount(item.count)}
            </span>
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
    </RadixTabs.Root>
  )
}
