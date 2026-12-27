// 서버가 검색, 정렬, 페이지 없이 전체를 주므로 화면에서 거르고, 정렬하고, 자름
import type { SortDirection } from '@/shared/ui/table'
import { DEFAULT_SORT } from './constants'
import type { Warehouse } from '@/entities/warehouse'
import type { WarehouseSearchParams } from './types'

// 기획: 액션을 뺀 칸 정렬 (주소는 글자가 길고 순서 의미가 약해 뺌)
const SORTABLE_FIELDS = ['code', 'name', 'type', 'supplyWarehouseCode', 'active'] as const

type WarehouseSortField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is WarehouseSortField =>
  SORTABLE_FIELDS.some((field) => field === value)

const isSortDirection = (value: string): value is SortDirection =>
  value === 'asc' || value === 'desc'

function parseSort(sort: string) {
  const parts = sort.split(',')
  if (parts.length !== 2) return undefined
  const [field, direction] = parts
  if (!isSortableField(field) || !isSortDirection(direction)) return undefined
  return { field, direction }
}

// 주소에 정렬할 수 없는 값이 있으면 기본 정렬로
export function toSort(value: string | null) {
  return value && parseSort(value) ? value : DEFAULT_SORT
}

const STATUS_MATCH = {
  ACTIVE: (warehouse: Warehouse) => warehouse.active,
  INACTIVE: (warehouse: Warehouse) => !warehouse.active,
  ALL: () => true,
}

// 검색어는 창고마다 다시 다듬지 않도록 한 번만 소문자로 바꿔서 받음
function matches(warehouse: Warehouse, params: WarehouseSearchParams, keyword: string) {
  const isKeywordMatch =
    !keyword ||
    warehouse.code.toLowerCase().includes(keyword) ||
    warehouse.name.toLowerCase().includes(keyword)
  const isTypeMatch = !params.type || warehouse.type === params.type
  const isSupplyMatch =
    !params.supplyWarehouseCode || warehouse.supplyWarehouseCode === params.supplyWarehouseCode
  return isKeywordMatch && isTypeMatch && isSupplyMatch && STATUS_MATCH[params.status](warehouse)
}

// 유형 순서: 권역 창고 => 지점 (글자순이면 BRANCH가 먼저라 따로 정함)
const TYPE_ORDER = { HQ: '0', BRANCH: '1' }

// 정렬 값: 담당 창고가 없는 권역 창고는 빈 글자 => 오름차순에서 맨 앞
function sortValue(warehouse: Warehouse, field: WarehouseSortField) {
  if (field === 'type') return TYPE_ORDER[warehouse.type]
  const value = warehouse[field]
  if (typeof value === 'boolean') return value ? '1' : '0'
  return value ?? ''
}

// 같은 값이면 코드순 => 정렬해도 순서가 흔들리지 않음
function compareBy(field: WarehouseSortField, direction: SortDirection) {
  const sign = direction === 'asc' ? 1 : -1
  return (a: Warehouse, b: Warehouse) =>
    sign * sortValue(a, field).localeCompare(sortValue(b, field), 'ko') ||
    a.code.localeCompare(b.code)
}

// 조건에 맞는 창고 전체(건수용)와 지금 페이지 창고
export function toWarehousePage(warehouses: Warehouse[], params: WarehouseSearchParams) {
  const sort = parseSort(params.sort) ?? parseSort(DEFAULT_SORT)
  const keyword = params.keyword?.trim().toLowerCase() ?? ''
  const filtered = warehouses.filter((warehouse) => matches(warehouse, params, keyword))
  const sorted = sort ? filtered.toSorted(compareBy(sort.field, sort.direction)) : filtered
  const start = params.page * params.size
  return {
    content: sorted.slice(start, start + params.size),
    totalElements: sorted.length,
    totalPages: Math.ceil(sorted.length / params.size),
  }
}

// 권역 창고마다 담당하는 활성 지점 수 (목록의 "담당 지점 N곳")
export function countBranchesBySupply(warehouses: Warehouse[]) {
  const counts = new Map<string, number>()
  for (const warehouse of warehouses) {
    if (warehouse.type !== 'BRANCH' || !warehouse.active || !warehouse.supplyWarehouseCode) continue
    counts.set(warehouse.supplyWarehouseCode, (counts.get(warehouse.supplyWarehouseCode) ?? 0) + 1)
  }
  return counts
}
