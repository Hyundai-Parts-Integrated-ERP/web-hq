// 변경할 값만 넘기고 undefined나 빈 문자열이면 주소에서 해당 값을 지움
import { useSearchParams } from 'react-router'
import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_STATUS,
  PAGE_SIZE_OPTIONS,
  PURCHASE_ORDER_STATUSES,
} from './constants'
import { defaultFrom, toDate, today } from './period'
import { toSort } from './sort'
import type { PurchaseOrderSearchParams, PurchaseOrderStatusFilter } from './types'

export type PurchaseOrderSearchChanges = Partial<
  Record<keyof PurchaseOrderSearchParams, string | number | undefined>
>

const isStatus = (value: string | null): value is PurchaseOrderStatusFilter =>
  value === 'ALL' || PURCHASE_ORDER_STATUSES.some((status) => status === value)

function toPage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 0 ? page : 0
}

function toSize(value: string | null) {
  const size = Number(value)
  return PAGE_SIZE_OPTIONS.includes(size) ? size : DEFAULT_PAGE_SIZE
}

// 검색 조건을 주소에 보관 => 새로고침, 뒤로 가기, 작성 후 목록으로 돌아와도 같은 목록이 보임
export function usePurchaseOrderSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const status = searchParams.get('status')

  const params: PurchaseOrderSearchParams = {
    keyword: searchParams.get('keyword') || undefined,
    status: isStatus(status) ? status : DEFAULT_STATUS,
    vendorCode: searchParams.get('vendorCode') || undefined,
    from: toDate(searchParams.get('from')) ?? defaultFrom(),
    to: toDate(searchParams.get('to')) ?? today(),
    page: toPage(searchParams.get('page')),
    size: toSize(searchParams.get('size')),
    sort: toSort(searchParams.get('sort')),
  }

  // replace: 기록을 새로 쌓지 않고 지금 기록을 바꿈 (자동 보정처럼 사용자가 직접 바꾸지 않은 경우)
  const updateParams = (changes: PurchaseOrderSearchChanges, options?: { replace?: boolean }) => {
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

  // 초기화: 필터, 기간, 정렬, 페이지를 지우고 개수만 유지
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
