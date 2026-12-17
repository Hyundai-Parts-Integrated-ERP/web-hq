import { useQueries } from '@tanstack/react-query'
import { purchaseOrdersQueryOptions } from '../api/purchaseOrderQuery'
import { PURCHASE_ORDER_STATUSES } from './constants'
import { toPurchaseOrderListQuery } from './toPurchaseOrderListQuery'
import type { PurchaseOrderSearchParams, PurchaseOrderStatus } from './types'

// 상태 탭 옆 숫자: 지금 검색어, 공급사, 작성일 기간에서 상태별 주문 수 (표에 나오는 건수와 같은 기준)
// 서버 요약(/summary)은 검색 조건과 상관없는 전체 기준이라 표와 숫자가 달라짐
// => 재고 현황 탭과 같이 상태마다 1건짜리 목록을 받아 totalElements만 씀
// 목록과 같은 purchaseOrderKeys 아래라 작성, 수정, 확정 후 함께 새로 고침됨
export function usePurchaseOrderStatusCounts(params: PurchaseOrderSearchParams, enabled: boolean) {
  const results = useQueries({
    queries: PURCHASE_ORDER_STATUSES.map((status) => ({
      ...purchaseOrdersQueryOptions(
        toPurchaseOrderListQuery({ ...params, status, page: 0, size: 1 }),
      ),
      enabled,
    })),
  })

  const counts = Object.fromEntries(
    PURCHASE_ORDER_STATUSES.map((status, index) => [status, results[index].data?.totalElements]),
  ) as Record<PurchaseOrderStatus, number | undefined>
  const isReady = results.every((result) => result.data)
  // 전체 = 상태별 합 (요청을 하나 더 보내지 않음)
  const total = isReady
    ? PURCHASE_ORDER_STATUSES.reduce((sum, status) => sum + (counts[status] ?? 0), 0)
    : undefined

  return { counts, total }
}
