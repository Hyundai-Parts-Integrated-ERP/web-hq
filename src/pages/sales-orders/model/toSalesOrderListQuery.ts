import { KEYWORD_MAX_LENGTH, SALES_ORDER_STATUSES } from './constants'
import { clampFrom } from './period'
import type { SalesOrderListQuery, SalesOrderSearchParams, SalesOrderStatusFilter } from './types'

// 전체는 거절, 취소까지 5가지 모두 보냄 (안 보내면 서버가 거절, 취소를 뺌)
const ALL_STATUSES = SALES_ORDER_STATUSES.join(',')

function toStatusQuery(status: SalesOrderStatusFilter) {
  if (status === 'ALL') return { statuses: ALL_STATUSES }
  if (status === 'DELAYED') return { statuses: 'APPROVED', delayed: true as const }
  return { statuses: status }
}

// 주소의 검색 조건 => 목록 API 조건 (지연 탭은 입고 대기 + delayed=true)
// 검색어는 앞뒤 공백을 빼고 30자까지, 기간은 365일을 넘으면 시작일을 당김 => 서버 400이 나지 않게
export function toSalesOrderListQuery({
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
