import { getErrorCode, getErrorDetails } from '@/shared/api'

// 목록, 상세, 승인, 거절, 취소에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const ERROR_MESSAGE: Record<string, string> = {
  SALES_ORDER_NOT_FOUND: '발주 요청을 찾을 수 없습니다.',
  INVALID_STATUS_TRANSITION: '발주 상태가 이미 바뀌었습니다. 최신 상태를 확인해 주세요.',
  INSUFFICIENT_STOCK: '출고 창고의 가용 재고가 부족합니다.',
  CONCURRENT_MODIFICATION: '다른 요청이 먼저 처리했습니다. 최신 상태를 확인해 주세요.',
  UPSTREAM_UNAVAILABLE: '재고 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  WAREHOUSE_NOT_FOUND: '창고를 찾을 수 없습니다.',
  INACTIVE_WAREHOUSE: '비활성 창고입니다.',
  PERIOD_TOO_LONG: '조회 기간은 최대 365일입니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export function getSalesOrderErrorMessage(error: unknown) {
  return ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 승인 409 INSUFFICIENT_STOCK: errors의 field가 "SKU@창고코드" => 부족한 부품코드만
export function getShortageSkus(error: unknown) {
  if (getErrorCode(error) !== 'INSUFFICIENT_STOCK') return []
  return getErrorDetails(error).map(({ field }) => field.split('@')[0])
}
