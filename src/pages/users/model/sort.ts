// 백엔드에서 정렬할 수 있는 항목 (User 엔팉이 필드 이름)
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'

export type SortableField =
  'employeeNumber' | 'name' | 'position' | 'tenancyName' | 'role' | 'status' | 'createdAt'

// name, desc => { filed: 'name', direction: 'desc' }
export function parseSort(sort: string) {
  const [field, direction] = sort.split(',')
  return { field, direction: (direction === 'desc' ? 'desc' : 'asc') as SortDirection }
}

// 같은 칸을 누를 때마다 오름차순 => 내림차순 => 기본 정렬
export function getNextSort(current: string, field: SortableField) {
  const { field: currentField, direction } = parseSort(current)

  if (currentField !== field) return `${field},asc`
  if (direction === 'asc') return `${field},desc`
  return DEFAULT_SORT
}
