// 변경할 값만 넘기고 undefined나 빈 문자열이면 주소에서 해당 값을 지움
import { useSearchParams } from 'react-router'
import { CATEGORY_OPTIONS, DEFAULT_PAGE_SIZE, DEFAULT_STATUS, PAGE_SIZE_OPTIONS } from './constants'
import { toSort } from './sort'
import type { PartSearchParams, PartStatusFilter } from './types'

export type PartSearchChanges = Partial<Record<keyof PartSearchParams, string | number | undefined>>

// 주소에 아무 값이나 적어도 화면이 깨지지 않도록 허용된 값만 사용
const isStatus = (value: string | null): value is PartStatusFilter =>
  value === 'ACTIVE' || value === 'INACTIVE' || value === 'ALL'

const isCategory = (value: string | null): value is string =>
  value !== null && CATEGORY_OPTIONS.includes(value)

function toPage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 0 ? page : 0
}

function toSize(value: string | null) {
  const size = Number(value)
  return PAGE_SIZE_OPTIONS.includes(size) ? size : DEFAULT_PAGE_SIZE
}

// 검색 조건을 주소에 보관 => 새로고침, 뒤로 가기, 주소 공유를 해도 같은 목록이 보임
// 나중에 서버가 검색, 필터를 지원하면 이 값을 그대로 API에 넘김
export function usePartSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const category = searchParams.get('category')
  const status = searchParams.get('status')

  const params: PartSearchParams = {
    keyword: searchParams.get('keyword') || undefined,
    category: isCategory(category) ? category : undefined,
    status: isStatus(status) ? status : DEFAULT_STATUS,
    page: toPage(searchParams.get('page')),
    size: toSize(searchParams.get('size')),
    sort: toSort(searchParams.get('sort')),
  }

  // replace: 기록을 새로 쌓지 않고 지금 기록을 바꿈 (자동 보정처럼 사용자가 직접 바꾸지 않은 경우)
  const updateParams = (changes: PartSearchChanges, options?: { replace?: boolean }) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === '') next.delete(key)
        else next.set(key, String(value))
      }
      // 조건이 바뀌면 결과가 달라지므로 1페이지로
      if (!('page' in changes)) next.delete('page')
      return next
    }, options)
  }

  // 초기화: 필터, 정렬, 페이지를 지우고 개수만 유지 (상태는 기본값 "활성"으로 돌아감)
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
