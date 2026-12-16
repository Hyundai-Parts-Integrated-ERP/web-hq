// 정렬 문자열("필드,방향") 다루기
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'
import type { Part } from './types'

// 기획: 액션을 뺀 모든 칸 정렬 가능 (서버 정렬 가능 필드에 모두 있음)
const SORTABLE_FIELDS = [
  'sku',
  'name',
  'category',
  'unit',
  'unitPrice',
  'safetyStock',
  'active',
  'createdAt',
] as const satisfies readonly (keyof Part)[]

export type PartSortField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is PartSortField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

// "name,desc" => { field: "name", direction: "desc" }, 형식이 틀리거나 정렬할 수 없는 칸이면 undefined
export function parseSort(sort: string) {
  const parts = sort.split(',')
  if (parts.length !== 2) return undefined
  const [field, direction] = parts
  if (!isSortableField(field) || !isSortDirection(direction)) return undefined
  return { field, direction }
}

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로 (예전에 공유한 링크 등)
export function toSort(value: string | null) {
  return value && parseSort(value) ? value : DEFAULT_SORT
}
