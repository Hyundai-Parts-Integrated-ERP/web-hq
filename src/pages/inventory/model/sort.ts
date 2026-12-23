// 정렬 문자열("필드,방향") 다루기
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'
import type { Stock } from './types'

// 서버가 정렬할 수 있는 칸만 (기획은 모든 칸이지만 서버는 이 4개)
const SORTABLE_FIELDS = [
  'sku',
  'currentQuantity',
  'safetyStock',
  'lastMovedAt',
] as const satisfies readonly (keyof Stock)[]

const isSortableField = (value: string) => (SORTABLE_FIELDS as readonly string[]).includes(value)

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로 (예전에 공유한 링크 등)
export function toSort(value: string | null) {
  const [field, direction, ...rest] = value?.split(',') ?? []
  const isValid = rest.length === 0 && isSortableField(field) && isSortDirection(direction ?? '')
  return isValid ? `${field},${direction}` : DEFAULT_SORT
}
