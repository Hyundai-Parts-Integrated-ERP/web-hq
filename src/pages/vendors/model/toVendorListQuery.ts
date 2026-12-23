import { KEYWORD_MAX_LENGTH } from './constants'
import type { VendorListQuery, VendorSearchParams, VendorStatusFilter } from './types'

// 상태 => 서버 active 값 (전체는 보내지 않음)
const ACTIVE_BY_STATUS: Record<VendorStatusFilter, boolean | undefined> = {
  ACTIVE: true,
  INACTIVE: false,
  ALL: undefined,
}

// 주소의 검색 조건 => 목록 API 조건
// 검색어는 앞뒤 공백을 빼고 서버 최대 길이(20자)까지만 => 주소에 긴 값을 적어도 400이 나지 않음
export function toVendorListQuery({
  keyword,
  status,
  ...rest
}: VendorSearchParams): VendorListQuery {
  return {
    ...rest,
    keyword: keyword?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined,
    active: ACTIVE_BY_STATUS[status],
  }
}
