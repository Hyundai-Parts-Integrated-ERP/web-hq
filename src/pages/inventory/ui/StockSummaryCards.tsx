import { useQuery } from '@tanstack/react-query'
import { stockSummaryQueryOptions } from '../api/inventoryQuery'
import { formatQuantity } from '../model/format'
import type { StockStatus } from '../model/types'
import * as styles from './InventoryPage/InventoryPage.css'

type Props = {
  status: StockStatus | undefined // 지금 표에 걸린 상태
  onStatusChange: (status: StockStatus | undefined) => void
}

// 상단 요약 카드 4개 (기획 IV-01 KPI)
// 화면을 열 때 요약 API를 따로 한 번 부름 => 필터를 바꿔도 요약 숫자는 그대로 (조회 범위 전체 기준)
// 카드를 누르면 상태 필터만 바뀌고 검색어, 창고 필터는 유지 (기획)
export default function StockSummaryCards({ status, onStatusChange }: Props) {
  const { data } = useQuery(stockSummaryQueryOptions())
  // 받기 전, 실패는 "-" => 0건으로 잘못 보이지 않게
  const show = (value: number | undefined) => (value === undefined ? '-' : formatQuantity(value))

  return (
    <ul className={styles.kpiList} aria-label="재고 요약">
      <li>
        <button
          type="button"
          className={styles.kpiCard}
          aria-pressed={status === undefined}
          onClick={() => onStatusChange(undefined)}
        >
          <span className={styles.kpiLabel}>총 SKU</span>
          <span className={styles.kpiValue}>
            {show(data?.totalSku)}
            <span className={styles.kpiUnit}>건</span>
          </span>
          <span className={styles.kpiHint}>재고가 있는 부품 수</span>
        </button>
      </li>
      <li>
        <button
          type="button"
          className={styles.kpiCard}
          aria-pressed={status === 'LOW'}
          onClick={() => onStatusChange('LOW')}
        >
          <span className={styles.kpiLabel}>부족 재고</span>
          <span className={styles.kpiValue}>
            {show(data?.lowStockCount)}
            <span className={styles.kpiUnit}>건</span>
          </span>
          <span className={styles.kpiHintLow}>안전재고 미만 SKU</span>
        </button>
      </li>
      <li>
        <button
          type="button"
          className={styles.kpiCard}
          aria-pressed={status === 'OUT'}
          onClick={() => onStatusChange('OUT')}
        >
          <span className={styles.kpiLabel}>재고 없음</span>
          <span className={styles.kpiValue}>
            {show(data?.outOfStockCount)}
            <span className={styles.kpiUnit}>건</span>
          </span>
          <span className={styles.kpiHintOut}>현재고 0 SKU</span>
        </button>
      </li>
      <li>
        {/* 표에는 이동 유형 필터가 없음 => 누를 수 없는 카드 (재고 변동 이력 화면이 생기면 연결) */}
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>최근 7일 조정</span>
          <span className={styles.kpiValue}>
            {show(data?.adjustmentCountLast7Days)}
            <span className={styles.kpiUnit}>건</span>
          </span>
          <span className={styles.kpiHint}>재고 조정 이력 건수</span>
        </div>
      </li>
    </ul>
  )
}
