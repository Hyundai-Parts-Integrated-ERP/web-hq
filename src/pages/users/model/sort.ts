// 정렬 문자열("필드,방향") 다루기
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'

// 개발 서버 Swagger에서 정렬할 수 있는 항목 => 이 밖의 항목은 서버가 400을 돌려줌
const SORTABLE_FIELDS = [
  'employeeNumber',
  'name',
  'role',
  'status',
  'createdAt',
  'lastLoginAt',
] as const

type SortableField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is SortableField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로 (예전에 공유한 링크 등)
export function toSort(value: string | null) {
  const sort = parseSort(value ?? DEFAULT_SORT)
  return sort && isSortableField(sort.field) ? `${sort.field},${sort.direction}` : DEFAULT_SORT
}

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

// "name,desc" => { field: "name", direction: "desc" }
// "필드,방향" 두 부분이 아니거나 방향이 asc, desc가 아니면 undefined (예: "name,sideways", "name,desc,extra")
function parseSort(sort: string) {
  const parts = sort.split(',')
  if (parts.length !== 2) return undefined
  const [field, direction] = parts
  return isSortDirection(direction) ? { field, direction } : undefined
}
