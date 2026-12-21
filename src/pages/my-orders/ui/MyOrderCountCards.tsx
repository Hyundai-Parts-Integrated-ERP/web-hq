import { useQuery } from '@tanstack/react-query'
import { myOrderCountsQueryOptions } from '../api/myOrderQuery'
import { formatCount } from '../model/format'
import type { SalesOrderCounts, SalesOrderStatusFilter } from '../model/types'
import * as styles from './MyOrdersPage/MyOrdersPage.css'

// 카드: 지금 챙겨야 할 것 순위 (승인 대기 => 도착 대기 => 지연 => 완료)
const CARDS = [
  { status: 'REQUESTED', label: '승인 대기', countKey: 'requestedCount' },
  { status: 'APPROVED', label: '도착 대기', countKey: 'approvedCount' },
  { status: 'DELAYED', label: '지연', countKey: 'delayedCount' },
  { status: 'RECEIVED', label: '입고 완료', countKey: 'receivedCount' },
] as const satisfies readonly {
  status: SalesOrderStatusFilter
  label: string
  countKey: keyof SalesOrderCounts
}[]

type Props = {
  status: SalesOrderStatusFilter // 지금 고른 상태 => 같은 카드가 눌린 모양
  onSelect: (status: string | undefined) => void // undefined면 전체
}

// 위 요약 카드 : 기간과 상관없이 자기 지점 전체 건수
// 누르면 아래 표가 그 상태로, 고른 카드를 다시 누르면 전체로
// 받기 전 "-", 못 받으면 "불러오지 못함" => 0건과 구분
function toCountText(count: number | undefined, isError: boolean) {
  if (count !== undefined) return formatCount(count)
  return isError ? '불러오지 못함' : '-'
}

export default function MyOrderCountCards({ status, onSelect }: Props) {
  const { data, isError } = useQuery(myOrderCountsQueryOptions())

  return (
    <div className={styles.countCards}>
      {CARDS.map((card) => {
        const count = data?.[card.countKey]
        const isSelected = status === card.status
        const isAlert = card.status === 'DELAYED' && !!count

        return (
          <button
            key={card.status}
            type="button"
            className={styles.countCard}
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected ? undefined : card.status)}
          >
            <span className={styles.countLabel}>{card.label}</span>
            <span
              className={
                isAlert ? `${styles.countValue} ${styles.countValueAlert}` : styles.countValue
              }
            >
              {toCountText(count, isError)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
