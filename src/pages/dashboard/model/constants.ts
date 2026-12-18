import { colors } from '@/shared/styles/tokens.css'
import type { PurchaseOrderStatus, SalesOrderStatus } from './types'

export const CHART_DAYS_OPTIONS = [7, 14, 30] as const // 서버는 1~30일
export const DEFAULT_CHART_DAYS = 7

// 상태 이름, 색은 지점 발주, 구매 주문 화면 배지와 같은 기준 (페이지끼리 import하지 않아서 여기 둠)
// 처리할 일 노랑, 진행 파랑, 완료 초록, 거절 코랄, 취소 회색
export const SALES_ORDER_STATUSES: SalesOrderStatus[] = [
  'REQUESTED',
  'APPROVED',
  'RECEIVED',
  'REJECTED',
  'CANCELED',
]

export const SALES_ORDER_STATUS_LABEL: Record<SalesOrderStatus, string> = {
  REQUESTED: '승인 대기',
  APPROVED: '입고 대기',
  RECEIVED: '입고 완료',
  REJECTED: '거절',
  CANCELED: '취소',
}

export const SALES_ORDER_STATUS_COLOR: Record<SalesOrderStatus, string> = {
  REQUESTED: colors.orange,
  APPROVED: colors.main,
  RECEIVED: colors.green,
  REJECTED: colors.coral,
  CANCELED: colors.gray300,
}

export const PURCHASE_ORDER_STATUSES: PurchaseOrderStatus[] = [
  'DRAFT',
  'CONFIRMED',
  'RECEIVED',
  'CANCELED',
]

export const PURCHASE_ORDER_STATUS_LABEL: Record<PurchaseOrderStatus, string> = {
  DRAFT: '작성 중',
  CONFIRMED: '입고 대기',
  RECEIVED: '입고 완료',
  CANCELED: '취소',
}

export const PURCHASE_ORDER_STATUS_COLOR: Record<PurchaseOrderStatus, string> = {
  DRAFT: colors.orange,
  CONFIRMED: colors.main,
  RECEIVED: colors.green,
  CANCELED: colors.gray300,
}
