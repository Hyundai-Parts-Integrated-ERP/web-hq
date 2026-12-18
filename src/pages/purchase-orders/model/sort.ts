// 정렬 문자열("필드,방향") 다루기
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'

// 서버 정렬 가능 항목 (Swagger)
const SORTABLE_FIELDS = ['poNumber', 'createdAt', 'expectedDate', 'totalAmount'] as const

type PurchaseOrderSortField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is PurchaseOrderSortField =>
  SORTABLE_FIELDS.some((field) => field === value)

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

function isValidSort(sort: string) {
  const parts = sort.split(',')
  if (parts.length !== 2) return false
  const [field, direction] = parts
  return isSortableField(field) && isSortDirection(direction)
}

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로
export function toSort(value: string | null) {
  return value && isValidSort(value) ? value : DEFAULT_SORT
}
