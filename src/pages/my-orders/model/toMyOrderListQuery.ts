import { KEYWORD_MAX_LENGTH, SALES_ORDER_STATUSES } from './constants'
import { clampFrom } from './period'
import type { SalesOrderListQuery, SalesOrderSearchParams, SalesOrderStatusFilter } from './types'

// 전체는 거절, 취소까지
const ALL_STATUSES = SALES_ORDER_STATUSES.join(',')

function toStatusQuery(status: SalesOrderStatusFilter) {
  if (status === 'ALL') return { statuses: ALL_STATUSES }
  if (status === 'DELAYED') return { statuses: 'APPROVED', delayed: true as const }
  return { statuses: status }
}

// 주소의 검색 조건 => 목록 API 조건
export function toMyOrderListQuery({
  keyword,
  status,
  from,
  to,
  ...rest
}: SalesOrderSearchParams): SalesOrderListQuery {
  return {
    ...rest,
    keyword: keyword?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined,
    ...toStatusQuery(status),
    from: clampFrom(from, to),
    to,
  }
}
