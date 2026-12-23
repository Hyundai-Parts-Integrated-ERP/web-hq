import { useSearchParams } from 'react-router'
import {
  KEYWORD_MAX_LENGTH,
  MOVEMENT_DEFAULT_PAGE_SIZE,
  MOVEMENT_DEFAULT_SORT,
  MOVEMENT_PAGE_SIZE_OPTIONS,
  MOVEMENT_TYPES,
} from './constants'
import { clampRange, getPeriodRange, toDate } from './movementPeriod'
import type { MovementListQuery, MovementSearchParams, MovementType } from './types'

export type MovementSearchChanges = Partial<
  Record<keyof MovementSearchParams, string | number | undefined>
>

const isMovementType = (value: string | null): value is MovementType =>
  (MOVEMENT_TYPES as (string | null)[]).includes(value)

function toPage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 0 ? page : 0
}

function toSize(value: string | null) {
  const size = Number(value)
  return MOVEMENT_PAGE_SIZE_OPTIONS.includes(size) ? size : MOVEMENT_DEFAULT_PAGE_SIZE
}

// 정렬은 발생 시각만 (서버도 occurredAt만 받음)
const toSort = (value: string | null) =>
  value === 'occurredAt,asc' || value === 'occurredAt,desc' ? value : MOVEMENT_DEFAULT_SORT

// 검색 조건을 주소에 보관 => 새로고침, 뒤로 가기, 다른 화면에서 건 링크로 같은 목록이 보임
// - 재고 상세의 "전체 이력": ?sku=부품코드 (정확 일치 => 비슷한 코드의 이력이 섞이지 않게)
// - 재고 현황의 "최근 7일 조정": ?types=ADJUST&from=7일 전
// - 메뉴로 들어오면 조건 없이 최근 30일 (기획)
export function useMovementSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const type = searchParams.get('types')
  const defaultRange = getPeriodRange('30d')

  const params: MovementSearchParams = {
    keyword: searchParams.get('keyword') || undefined,
    sku: searchParams.get('sku')?.trim() || undefined,
    warehouseCode: searchParams.get('warehouseCode') || undefined,
    type: isMovementType(type) ? type : undefined,
    from: toDate(searchParams.get('from')) ?? defaultRange.from,
    to: toDate(searchParams.get('to')) ?? defaultRange.to,
    page: toPage(searchParams.get('page')),
    size: toSize(searchParams.get('size')),
    sort: toSort(searchParams.get('sort')),
  }

  // 화면 값 이름(type) => 주소 이름(types, 서버와 같음)
  const updateParams = (changes: MovementSearchChanges, options?: { replace?: boolean }) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(changes)) {
        const name = key === 'type' ? 'types' : key
        if (value === undefined || value === '') next.delete(name)
        else next.set(name, String(value))
      }
      // 조건이 바뀌면 결과가 달라지므로 1페이지로
      if (!('page' in changes)) next.delete('page')
      return next
    }, options)
  }

  // 초기화: 조건, 기간(최근 30일), 정렬, 페이지를 지우고 개수만 유지
  const resetParams = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams()
      const size = prev.get('size')
      if (size) next.set('size', size)
      return next
    })
  }

  return { params, updateParams, resetParams }
}

// 주소 조건 => API 조건
// 검색어는 앞뒤 공백을 빼고 최대 길이까지만, 기간이 365일을 넘으면 시작일을 당겨서 보냄 => 400이 나지 않게
export function toMovementListQuery({
  keyword,
  warehouseCode,
  type,
  from,
  to,
  ...rest
}: MovementSearchParams): MovementListQuery {
  return {
    ...rest,
    keyword: keyword?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined,
    warehouseCodes: warehouseCode,
    types: type,
    from: clampRange(from, to).from,
    to,
  }
}
