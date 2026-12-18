import { getErrorCode } from '@/shared/api'

// 작성, 수정, 확정, 입고, 취소에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const ERROR_MESSAGE: Record<string, string> = {
  PURCHASE_ORDER_NOT_FOUND: '구매 주문을 찾을 수 없습니다.',
  INVALID_STATUS_TRANSITION: '주문 상태가 이미 바뀌었습니다. 최신 상태를 확인해 주세요.',
  PARTIAL_RECEIPT_NOT_SUPPORTED:
    '남은 수량을 모두 입고해야 합니다. 최신 정보를 불러온 뒤 다시 시도해 주세요.',
  CONCURRENT_MODIFICATION:
    '다른 사용자가 먼저 수정했습니다. 최신 정보를 불러온 뒤 다시 시도해 주세요.',
  PRICE_CHANGED: '작성 이후 단가가 바뀐 부품이 있습니다. 다시 저장한 뒤 확정해 주세요.',
  VENDOR_NOT_FOUND: '공급사를 찾을 수 없습니다. 공급사를 다시 골라 주세요.',
  INACTIVE_VENDOR: '거래하지 않는 공급사입니다. 공급사를 다시 골라 주세요.',
  WAREHOUSE_NOT_FOUND: '입고 창고를 찾을 수 없습니다. 창고를 다시 골라 주세요.',
  INACTIVE_WAREHOUSE: '비활성 창고입니다. 입고 창고를 다시 골라 주세요.',
  NOT_HQ_WAREHOUSE: '권역 창고만 입고 창고로 고를 수 있습니다.',
  ITEM_NOT_FOUND: '없는 부품이 있습니다. 부품을 다시 골라 주세요.',
  INACTIVE_ITEM: '비활성 부품이 있습니다. 부품을 다시 골라 주세요.',
  DUPLICATE_SKU: '같은 부품이 두 줄에 있습니다.',
  EMPTY_LINE: '품목을 한 줄 이상 넣어 주세요.',
  IDEMPOTENCY_KEY_REUSED: '같은 요청이 처리 중입니다. 잠시 후 다시 시도해 주세요.',
  UPSTREAM_UNAVAILABLE: '부품, 재고 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export function getPurchaseOrderErrorMessage(error: unknown) {
  return ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 공급사, 창고 오류는 그 칸 아래에 => 어느 칸을 고쳐야 하는지 바로 보이게
const FIELD_BY_CODE: Record<string, 'vendorCode' | 'warehouseCode'> = {
  VENDOR_NOT_FOUND: 'vendorCode',
  INACTIVE_VENDOR: 'vendorCode',
  WAREHOUSE_NOT_FOUND: 'warehouseCode',
  INACTIVE_WAREHOUSE: 'warehouseCode',
  NOT_HQ_WAREHOUSE: 'warehouseCode',
}

export function getPurchaseOrderErrorField(error: unknown) {
  return FIELD_BY_CODE[getErrorCode(error)]
}

export const isConcurrentModification = (error: unknown) =>
  getErrorCode(error) === 'CONCURRENT_MODIFICATION'
