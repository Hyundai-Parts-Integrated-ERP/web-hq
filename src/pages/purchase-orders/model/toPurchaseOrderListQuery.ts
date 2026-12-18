import { KEYWORD_MAX_LENGTH, PURCHASE_ORDER_STATUSES } from './constants'
import { clampFrom } from './period'
import type { PurchaseOrderListQuery, PurchaseOrderSearchParams } from './types'

// 전체는 취소까지 4가지 모두 보냄 (안 보내면 서버가 취소를 뺌)
const ALL_STATUSES = PURCHASE_ORDER_STATUSES.join(',')

// 주소의 검색 조건 => 목록 API 조건
// 검색어는 앞뒤 공백을 빼고 20자까지, 기간은 365일을 넘으면 시작일을 당김 => 서버 400이 나지 않게
export function toPurchaseOrderListQuery({
  keyword,
  status,
  from,
  to,
  ...rest
}: PurchaseOrderSearchParams): PurchaseOrderListQuery {
  return {
    ...rest,
    keyword: keyword?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined,
    statuses: status === 'ALL' ? ALL_STATUSES : status,
    from: clampFrom(from, to),
    to,
  }
}
