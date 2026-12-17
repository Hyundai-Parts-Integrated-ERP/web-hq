import type { BadgeTone } from '@/shared/ui/badge'
import type { PurchaseOrderStatus, VendorStatusFilter } from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20 // 서버 기본값과 같음
export const DEFAULT_SORT = 'code,asc' // Figma: 코드 정렬 (서버 기본은 등록일 최신순)
export const DEFAULT_STATUS: VendorStatusFilter = 'ALL' // Figma: 상태 전체

// 서버 길이 제한 (CreateVendorRequest, 목록 keyword)
export const KEYWORD_MAX_LENGTH = 20
export const CODE_MAX_LENGTH = 10
export const NAME_MAX_LENGTH = 50
export const ADDRESS_MAX_LENGTH = 255
export const CONTACT_MAX_LENGTH = 50 // 담당자, 연락처

export const STATUS_FILTER_LABEL: Record<VendorStatusFilter, string> = {
  ACTIVE: '활성',
  INACTIVE: '비활성',
  ALL: '상태 전체',
}

export const ACTIVE_LABEL = { true: '활성', false: '비활성' } as const

// 상태 배지: 부품, 창고와 같음
export const ACTIVE_TONE: Record<'true' | 'false', BadgeTone> = {
  true: 'primary',
  false: 'muted',
}

// 상세 서랍 구매 주문 상태 (지금은 입고 대기만 받음, 다른 상태도 이름은 맞춰 둠)
export const PURCHASE_ORDER_STATUS_LABEL: Record<PurchaseOrderStatus, string> = {
  DRAFT: '작성 중',
  CONFIRMED: '입고 대기',
  RECEIVED: '입고 완료',
  CANCELED: '취소',
}
