import { useQueries } from '@tanstack/react-query'
import { myOrdersQueryOptions } from '../api/myOrderQuery'
import { SALES_ORDER_STATUSES } from './constants'
import { toMyOrderListQuery } from './toMyOrderListQuery'
import type { SalesOrderSearchParams, SalesOrderStatus, SalesOrderStatusFilter } from './types'

const DELAYED: SalesOrderStatusFilter = 'DELAYED'

// 상태 탭 옆 숫자: 지금 검색어, 긴급도, 요청일 기간에서 상태별 발주 수 (표에 나오는 건수와 같은 기준)
// 서버 요약(/summary)은 검색 조건과 상관없는 전체 기준이라 표와 숫자가 달라짐
// => 재고 현황 탭과 같이 상태마다 1건짜리 목록을 받아 totalElements만 씀
// 목록과 같은 myOrderKeys 아래라 작성, 입고 확인, 취소 후 함께 새로 고침됨
export function useMyOrderStatusCounts(params: SalesOrderSearchParams, enabled: boolean) {
  // 상태 5개 + 지연 (지연은 도착 대기 안의 일부라 전체 합에는 넣지 않음)
  const results = useQueries({
    queries: [...SALES_ORDER_STATUSES, DELAYED].map((status) => ({
      ...myOrdersQueryOptions(toMyOrderListQuery({ ...params, status, page: 0, size: 1 })),
      enabled,
    })),
  })

  const counts = Object.fromEntries(
    SALES_ORDER_STATUSES.map((status, index) => [status, results[index].data?.totalElements]),
  ) as Record<SalesOrderStatus, number | undefined>
  const delayed = results.at(-1)?.data?.totalElements
  // 전체 합은 상태 5개로만 셈 => 지연 조회가 실패해도 전체 건수는 보임
  const isReady = SALES_ORDER_STATUSES.every((status) => counts[status] !== undefined)
  // 전체 = 상태별 합 (요청을 하나 더 보내지 않음)
  const total = isReady
    ? SALES_ORDER_STATUSES.reduce((sum, status) => sum + (counts[status] ?? 0), 0)
    : undefined

  return { counts, total, delayed }
}
