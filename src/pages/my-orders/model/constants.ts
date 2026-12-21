import type { BadgeTone } from '@/shared/ui/badge'
import type {
  DiscrepancyReasonCode,
  RejectReasonCode,
  SalesOrderPriority,
  SalesOrderStatus,
  SalesOrderStatusFilter,
} from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20 // 서버 기본 값과 같음
export const DEFAULT_SORT = 'requestedAt,desc' // 서버 기본 : 최근 요청 순
export const DEFAULT_STATUS: SalesOrderStatusFilter = 'ALL'

// 서버 제한
export const KEYWORD_MAX_LENGTH = 30 // SO 번호
export const NOTE_MAX_LENGTH = 200 // 요청 메모, 입고 메모
export const CANCEL_REASON_MAX_LENGTH = 500
export const DEFAULT_PERIOD_DAYS = 90
export const MAX_PERIOD_DAYS = 365
export const MAX_LINE_COUNT = 50 // 구매 주문과 같은 기준
export const MAX_QUANTITY = 999_999
export const SALES_ORDER_STATUSES: SalesOrderStatus[] = [
  'REQUESTED',
  'APPROVED',
  'RECEIVED',
  'REJECTED',
  'CANCELED',
]

// 지점 기준 이름 : 승인되면 본사가 보내주기를 기다리는
export const STATUS_LABEL: Record<SalesOrderStatus, string> = {
  REQUESTED: '승인 대기',
  APPROVED: '도착 대기',
  RECEIVED: '입고 완료',
  REJECTED: '거절',
  CANCELED: '취소',
}

// 본사 화면과 같은 색 규칙
export const STATUS_TONE: Record<SalesOrderStatus, BadgeTone> = {
  REQUESTED: 'orange',
  APPROVED: 'primary',
  RECEIVED: 'lime',
  REJECTED: 'coral',
  CANCELED: 'coral',
}

export const PRIORITY_LABEL: Record<SalesOrderPriority, string> = {
  NORMAL: '일반',
  URGENT: '긴급',
}

export const REJECT_REASON_LABEL: Record<RejectReasonCode, string> = {
  OUT_OF_STOCK: '재고 부족',
  POLICY_VIOLATION: '정책 위반',
  DUPLICATE_REQUEST: '중복 요청',
  OTHER: '기타',
}

export const DISCREPANCY_REASON_LABEL: Record<DiscrepancyReasonCode, string> = {
  MISSING: '누락',
  DAMAGED: '파손',
  OTHER: '기타',
}

// 차이 사유 고르는 순서
export const DISCREPANCY_REASON_CODES = [
  'MISSING',
  'DAMAGED',
  'OTHER',
] as const satisfies readonly DiscrepancyReasonCode[]
