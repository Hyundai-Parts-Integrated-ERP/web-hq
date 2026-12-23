import type { BadgeTone } from '@/shared/ui/badge'
import type { AdjustmentType, MovementSourceType, MovementType, StockStatus } from './types'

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

export const MOVEMENT_TYPES: MovementType[] = ['INBOUND', 'OUTBOUND', 'ADJUST', 'TRANSFER']

// 유형 배지: 종류라서 상태 색(주황 주의, 빨강 위험, 연두 정상) 대신 파랑, 보라 계열로 구분
// 입고 연파랑, 출고 보라 (가장 많은 두 유형을 색으로 확실히 구분), 조정 회색
// 늘고 줄었는지는 수량 칸의 +초록, -빨강이 보여줌
export const MOVEMENT_TYPE_TONE: Record<MovementType, BadgeTone> = {
  INBOUND: 'primary',
  OUTBOUND: 'purple',
  ADJUST: 'neutral',
  TRANSFER: 'blue50',
}

// 사유·원천 칸의 원천 이름 (지점 주문은 입고, 출고에 따라 나눠 보여 줌)
export const MOVEMENT_SOURCE_LABEL: Record<MovementSourceType, string> = {
  PURCHASE_ORDER: '구매 입고',
  SALES_ORDER: '지점 주문',
  ADJUSTMENT: '재고 조정',
  FIELD_OUTBOUND: '현장 출고',
  FIELD_INBOUND: '현장 입고',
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
  { value: 'LOST', label: '분실' },
  { value: OTHER_REASON, label: '기타' },
]

// 조정 유형마다 고를 수 있는 사유 (QA: 증가인데 파손처럼 맞지 않는 사유가 골라짐)
// 하나뿐이면 그 사유로 고정 => 증가는 기타라서 메모도 필수
const REASONS_BY_TYPE: Record<AdjustmentType, string[]> = {
  INCREASE: [OTHER_REASON],
  DECREASE: ['DAMAGED', 'LOST', OTHER_REASON],
  PHYSICAL_COUNT: ['PHYSICAL_COUNT'],
}

export const getReasonOptions = (type: AdjustmentType) =>
  ADJUSTMENT_REASONS.filter((reason) => REASONS_BY_TYPE[type].includes(reason.value))

export const isReasonAllowed = (type: AdjustmentType, reasonCode: string) =>
  REASONS_BY_TYPE[type].includes(reasonCode)

// 고정 사유가 있으면 그 값, 고를 수 있으면 빈 값
export const getDefaultReason = (type: AdjustmentType) => {
  const reasons = REASONS_BY_TYPE[type]
  return reasons.length === 1 ? reasons[0] : ''
}

// 사유 코드 => 이름 (목록에 없는 코드는 코드 그대로 보여 줌)
export const getReasonLabel = (reasonCode: string) =>
  ADJUSTMENT_REASONS.find((reason) => reason.value === reasonCode)?.label ?? reasonCode

// 재고 변동 이력 (기획 IV-03)
export const MOVEMENT_PAGE_SIZE_OPTIONS = [20, 50, 100]
export const MOVEMENT_DEFAULT_PAGE_SIZE = 50 // 서버 기본값과 같음
export const MOVEMENT_DEFAULT_SORT = 'occurredAt,desc' // 서버 기본: 최신순
export const MOVEMENT_MAX_RANGE_DAYS = 365 // 서버 조회 기간 최대

export const ADJUSTMENT_QUANTITY_MAX = 1_000_000 // 서버 수량 최대값
export const MEMO_MAX_LENGTH = 500
