// 정렬 문자열("필드,방향") 다루기
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'

// 서버 정렬 가능 항목 중 표에 있는 칸 (등록일은 표에 없음)
const SORTABLE_FIELDS = ['code', 'name', 'active'] as const

type VendorSortField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is VendorSortField =>
  SORTABLE_FIELDS.some((field) => field === value)

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

function isValidSort(sort: string) {
  const parts = sort.split(',')
  if (parts.length !== 2) return false
  const [field, direction] = parts
  return isSortableField(field) && isSortDirection(direction)
}

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로 (예전에 공유한 링크 등)
export function toSort(value: string | null) {
  return value && isValidSort(value) ? value : DEFAULT_SORT
}
