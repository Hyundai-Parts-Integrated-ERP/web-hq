import type { BadgeTone } from '@/shared/ui/badge'
import type { PurchaseOrderStatus, PurchaseOrderStatusFilter } from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20 // 서버 기본값과 같음
export const DEFAULT_SORT = 'createdAt,desc' // 서버 기본: 최근 작성 순
export const DEFAULT_STATUS: PurchaseOrderStatusFilter = 'ALL'

// 서버 제한 (Swagger)
export const KEYWORD_MAX_LENGTH = 20
export const MEMO_MAX_LENGTH = 500 // 작성 메모, 입고 메모
export const CANCEL_REASON_MAX_LENGTH = 255
export const DEFAULT_PERIOD_DAYS = 90 // 기간을 안 고르면 최근 90일 (서버 기본과 같음)
export const MAX_PERIOD_DAYS = 365 // 양 끝 날짜 포함
export const MAX_LINE_COUNT = 50 // 기획: 한 주문에 50줄까지 (서버는 제한 없음)
export const MAX_QUANTITY = 999_999

export const PURCHASE_ORDER_STATUSES: PurchaseOrderStatus[] = [
  'DRAFT',
  'CONFIRMED',
  'RECEIVED',
  'CANCELED',
]

export const STATUS_LABEL: Record<PurchaseOrderStatus, string> = {
  DRAFT: '작성 중',
  CONFIRMED: '입고 대기',
  RECEIVED: '입고 완료',
  CANCELED: '취소',
}

// 작성 중은 회색, 입고 대기는 파랑(처리할 일), 입고 완료는 초록, 취소는 흐리게
export const STATUS_TONE: Record<PurchaseOrderStatus, BadgeTone> = {
  DRAFT: 'orange', // 재고 부족, 사용자 변경 대기와 같은 노랑 => 아직 처리할 일이 남음
  CONFIRMED: 'primary',
  RECEIVED: 'lime', // 재고 "정상" 배지와 같은 연두
  CANCELED: 'coral', // 재고 없음, 사용자 정지와 같은 빨강
}
