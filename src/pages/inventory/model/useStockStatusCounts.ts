import { useQueries } from '@tanstack/react-query'
import { stocksQueryOptions } from '../api/inventoryQuery'
import { STOCK_STATUSES } from './constants'
import type { StockListQuery, StockStatus } from './types'

// 상태 탭 옆 숫자: 지금 검색어, 창고 조건에서 상태별 줄 수 (표에 나오는 줄 수와 같은 기준)
// 서버에 상태별 개수 API가 없음 => 상태마다 1개짜리 목록을 받아 totalElements만 씀
// 목록과 같은 inventoryKeys 아래라 조정, 안전재고 저장 후 함께 새로 고침됨
export function useStockStatusCounts(query: StockListQuery) {
  const base = { ...query, status: undefined, page: 0, size: 1 }
  const results = useQueries({
    queries: STOCK_STATUSES.map((status) => stocksQueryOptions({ ...base, status })),
  })

  const counts = Object.fromEntries(
    STOCK_STATUSES.map((status, index) => [status, results[index].data?.totalElements]),
  ) as Record<StockStatus, number | undefined>
  const isReady = results.every((result) => result.data)
  // 전체 = 상태별 합 (요청을 하나 더 보내지 않음)
  const total = isReady
    ? STOCK_STATUSES.reduce((sum, status) => sum + (counts[status] ?? 0), 0)
    : undefined

  return { counts, total }
}
