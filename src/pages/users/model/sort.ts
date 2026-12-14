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

export type SortableField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is SortableField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로 (예전에 공유한 링크 등)
export function toSort(value: string | null) {
  const { field, direction } = parseSort(value ?? DEFAULT_SORT)
  return isSortableField(field) ? `${field},${direction}` : DEFAULT_SORT
}

// "name,desc" => { field: "name", direction: "desc" }
export function parseSort(sort: string) {
  const [field, direction] = sort.split(',')
  const sortDirection: SortDirection = direction === 'desc' ? 'desc' : 'asc'
  return { field, direction: sortDirection }
}

// 같은 칸을 누를 때마다 오름차순 => 내림차순 => 기본 정렬
export function getNextSort(current: string, field: SortableField) {
  const { field: currentField, direction } = parseSort(current)

  if (currentField !== field) return `${field},asc`
  if (direction === 'asc') return `${field},desc`
  return DEFAULT_SORT
}
