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

// 지점 대시보드: 지점에게 승인은 물건을 기다리는 단계 => "도착 대기" (내 지점 발주 화면과 같은 이름)
export const BRANCH_ORDER_STATUS_LABEL: Record<SalesOrderStatus, string> = {
  ...SALES_ORDER_STATUS_LABEL,
  APPROVED: '도착 대기',
}

// 지점 대시보드 도넛 (토스식): 파랑 한 계열을 진하기로 나눔, 끝난 항목은 회색
// 지점이 지금 챙길 상태일수록 진하게 => 도착 대기(입고 확인할 것)가 가장 진함
export const BRANCH_ORDER_STATUS_COLOR: Record<SalesOrderStatus, string> = {
  REQUESTED: colors.blue200,
  APPROVED: colors.main,
  RECEIVED: colors.blue50,
  REJECTED: colors.gray400,
  CANCELED: colors.gray300,
}

// 재고 상태 도넛 (토스식): 없음이 가장 진한 파랑, 부족은 중간, 정상은 연한 파랑
export const STOCK_STATUSES = ['NORMAL', 'LOW', 'OUT'] as const
export const STOCK_STATUS_LABEL: Record<(typeof STOCK_STATUSES)[number], string> = {
  NORMAL: '정상',
  LOW: '부족',
  OUT: '없음',
}
export const STOCK_STATUS_COLOR: Record<(typeof STOCK_STATUSES)[number], string> = {
  NORMAL: colors.blue50,
  LOW: colors.blue200,
  OUT: colors.main,
}
