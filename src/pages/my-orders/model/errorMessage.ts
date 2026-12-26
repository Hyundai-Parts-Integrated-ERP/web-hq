import { getErrorCode } from '@/shared/api'

// 목록, 상세, 작성, 입고 확인, 취소에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const ERROR_MESSAGE: Record<string, string> = {
  SALES_ORDER_NOT_FOUND: '발주 요청을 찾을 수 없습니다.',
  INVALID_STATUS_TRANSITION: '발주 상태가 이미 바뀌었습니다. 최신 상태를 확인해 주세요.',
  ALREADY_RECEIVED: '다른 사용자가 먼저 입고 확인을 했습니다.',
  CONCURRENT_MODIFICATION: '다른 요청이 먼저 처리했습니다. 최신 상태를 확인해 주세요.',
  QUANTITY_EXCEEDS_APPROVED: '받은 수량이 승인 수량보다 많습니다.',
  DISCREPANCY_REASON_REQUIRED: '수량 차이 사유를 골라 주세요.',
  STOCK_COMMAND_BUSY: '재고 반영을 처리하고 있습니다. 잠시 후 같은 내용으로 다시 시도해 주세요.',
  STOCK_RESULT_PENDING: '재고 반영 결과를 확인하지 못했습니다. 같은 내용으로 다시 시도해 주세요.',
  INSUFFICIENT_STOCK: '출고 창고 재고가 부족합니다. 본사에 문의해 주세요.',
  ITEM_NOT_FOUND: '없거나 비활성인 부품이 있습니다.',
  SUPPLY_WAREHOUSE_NOT_FOUND: '지점의 담당 출고 창고가 없습니다. 본사에 문의해 주세요.',
  INACTIVE_WAREHOUSE: '비활성 창고입니다.',
  IDEMPOTENCY_KEY_REUSED: '이미 처리한 요청입니다. 목록에서 확인해 주세요.',
  UPSTREAM_UNAVAILABLE: '연결된 서비스에 접속하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  PERIOD_TOO_LONG: '조회 기간은 최대 365일입니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export function getMyOrderErrorMessage(error: unknown) {
  return ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 취소에서만 뜻이 다른 오류
// - 403: 취소 버튼은 권한이 있을 때만 보임 => 대부분 창을 연 사이 본사가 승인한 경우 (승인한 발주는 본사만 취소)
// - STOCK_COMMAND_BUSY: 본사 승인의 결과가 정해지지 않음 => 기다려도 풀리지 않을 수 있어 본사 문의로 안내
export function getCancelErrorMessage(error: unknown) {
  const code = getErrorCode(error)
  if (code === 'FORBIDDEN') return '본사가 먼저 승인했거나 취소 권한이 없는 요청입니다.'
  if (code === 'STOCK_COMMAND_BUSY') {
    return '본사에서 승인 처리 중이라 취소할 수 없습니다. 계속되면 본사에 문의해 주세요.'
  }
  return getMyOrderErrorMessage(error)
}
