import type { BadgeTone } from '@/shared/ui/badge'
import type {
  DiscrepancyReasonCode,
  RejectReasonCode,
  SalesOrderPriority,
  SalesOrderStatus,
  SalesOrderStatusFilter,
} from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20 // 서버 기본값과 같음
export const DEFAULT_SORT = 'requestedAt,desc' // 서버 기본: 최근 요청 순
export const DEFAULT_STATUS: SalesOrderStatusFilter = 'ALL'

// 서버 제한 (Swagger)
export const KEYWORD_MAX_LENGTH = 30 // SO 번호, 지점 창고 코드 (창고 코드 최대 30자)
export const REJECT_MEMO_MAX_LENGTH = 200
export const CANCEL_REASON_MAX_LENGTH = 500
export const DEFAULT_PERIOD_DAYS = 90 // 기간을 안 고르면 최근 90일 (서버 기본과 같음)
export const MAX_PERIOD_DAYS = 365 // 양 끝 날짜 포함

// 탭 순서: 처리할 일(승인 대기) => 진행 => 끝난 것
export const SALES_ORDER_STATUSES: SalesOrderStatus[] = [
  'REQUESTED',
  'APPROVED',
  'RECEIVED',
  'REJECTED',
  'CANCELED',
]

export const STATUS_LABEL: Record<SalesOrderStatus, string> = {
  REQUESTED: '승인 대기',
  APPROVED: '입고 대기', // 승인 = 출고 창고 재고 예약, 지점이 받으면 입고 완료
  RECEIVED: '입고 완료',
  REJECTED: '거절',
  CANCELED: '취소',
}

// 구매 주문과 같은 색 규칙: 처리할 일 노랑, 진행 파랑, 완료 연두, 끝난 거절·취소 코랄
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

// 거절 사유 고르는 순서 (서버 enum과 같음)
export const REJECT_REASON_CODES = [
  'OUT_OF_STOCK',
  'POLICY_VIOLATION',
  'DUPLICATE_REQUEST',
  'OTHER',
] as const satisfies readonly RejectReasonCode[]

export const DISCREPANCY_REASON_LABEL: Record<DiscrepancyReasonCode, string> = {
  MISSING: '누락',
  DAMAGED: '파손',
  OTHER: '기타',
}
