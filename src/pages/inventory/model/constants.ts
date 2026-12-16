import type { BadgeTone } from '@/shared/ui/badge'
import type { AdjustmentType, MovementType, StockStatus } from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_SORT = 'sku,asc' // 서버 기본 정렬과 같음

export const KEYWORD_MAX_LENGTH = 50 // 기획: 검색어 50자 제한, 넘는 글자는 잘림

// 상태: 서버는 정상, 부족, 없음 3가지 (기획의 "과잉"은 서버에 없어 뺌)
export const STOCK_STATUSES: StockStatus[] = ['NORMAL', 'LOW', 'OUT']

export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  NORMAL: '정상',
  LOW: '부족',
  OUT: '없음',
}

export const STOCK_STATUS_TONE: Record<StockStatus, BadgeTone> = {
  // 정상 연두, 부족 주황, 없음 빨강
  NORMAL: 'lime',
  LOW: 'orange',
  OUT: 'coral',
}

export const MOVEMENT_TYPE_LABEL: Record<MovementType, string> = {
  INBOUND: '입고',
  OUTBOUND: '출고',
  ADJUST: '조정',
  TRANSFER: '이동',
}

export const ADJUSTMENT_TYPE_LABEL: Record<AdjustmentType, string> = {
  INCREASE: '증가 (+)',
  DECREASE: '감소 (-)',
  PHYSICAL_COUNT: '실사 보정',
}

// 조정 사유: 서버에 정해진 목록이 없음 (영문 대문자, 밑줄 30자 이내면 저장됨)
// Swagger 예시 값(PHYSICAL_COUNT, DAMAGED) + 기획의 "기타" => 백엔드에 이 목록으로 쓴다고 공유함
// 목록이 정해지면 여기만 바꿈
export const OTHER_REASON = 'OTHER'
export const ADJUSTMENT_REASONS = [
  { value: 'PHYSICAL_COUNT', label: '실사 차이' },
  { value: 'DAMAGED', label: '파손' },
  { value: OTHER_REASON, label: '기타' },
]

export const ADJUSTMENT_QUANTITY_MAX = 1_000_000 // 서버 수량 최대값
export const MEMO_MAX_LENGTH = 500
