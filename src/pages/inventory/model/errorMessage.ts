import { getErrorCode } from '@/shared/api'

const COMMON_ERROR_MESSAGE: Record<string, string> = {
  ITEM_NOT_FOUND: '부품을 찾을 수 없습니다.',
  WAREHOUSE_NOT_FOUND: '창고를 찾을 수 없습니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export const isConcurrentModification = (error: unknown) =>
  getErrorCode(error) === 'CONCURRENT_MODIFICATION'

// 재고 조정 (Swagger 409, 400 코드)
const ADJUST_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  NEGATIVE_STOCK: '조정 후 재고가 0보다 작아집니다. 수량을 확인해 주세요.',
  NO_STOCK_CHANGE: '조정 전후 재고가 같습니다. 수량을 확인해 주세요.',
  // 다시 받은 현재 재고가 보이므로 확인 후 다시 저장
  CONCURRENT_MODIFICATION:
    '그 사이 재고가 바뀌었습니다. 바뀐 현재 재고를 확인한 뒤 다시 저장해 주세요.',
  IDEMPOTENCY_KEY_REUSED: '이미 처리 중인 요청입니다. 잠시 후 다시 시도해 주세요.',
  INACTIVE_WAREHOUSE: '비활성 창고는 조정할 수 없습니다.',
  INACTIVE_ITEM: '비활성 부품은 조정할 수 없습니다.',
}

export function getAdjustErrorMessage(error: unknown) {
  return ADJUST_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

export function getThresholdErrorMessage(error: unknown) {
  return COMMON_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 변동 이력 CSV 내보내기
const EXPORT_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  EXPORT_TOO_LARGE: '10,000건이 넘어 내보낼 수 없습니다. 기간이나 조건을 좁혀 주세요.',
}

export function getMovementExportErrorMessage(error: unknown) {
  return (
    EXPORT_ERROR_MESSAGE[getErrorCode(error)] ?? '내보내지 못했습니다. 잠시 후 다시 시도해 주세요.'
  )
}
