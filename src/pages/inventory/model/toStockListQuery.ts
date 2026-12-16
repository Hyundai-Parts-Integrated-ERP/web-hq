import { KEYWORD_MAX_LENGTH } from './constants'
import type { StockListQuery, StockSearchParams } from './types'

// 주소의 검색 조건 => 목록 API 조건
// 검색어는 앞뒤 공백을 빼고 최대 길이까지만 => 주소에 긴 값을 직접 적어도 400이 나지 않음
export function toStockListQuery({
  keyword,
  warehouseCode,
  ...rest
}: StockSearchParams): StockListQuery {
  return {
    ...rest,
    keyword: keyword?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined,
    warehouseCodes: warehouseCode,
  }
}
