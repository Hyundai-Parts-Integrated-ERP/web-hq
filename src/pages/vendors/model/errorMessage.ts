import { getErrorCode } from '@/shared/api'

// 등록, 수정, 활성 변경에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const COMMON_ERROR_MESSAGE: Record<string, string> = {
  VENDOR_NOT_FOUND: '공급사를 찾을 수 없습니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export const isConcurrentModification = (error: unknown) =>
  getErrorCode(error) === 'CONCURRENT_MODIFICATION'

// 등록: 코드 중복은 칸 아래, 나머지는 버튼 위
const CREATE_FIELD_ERROR: Record<string, { field: 'code'; message: string }> = {
  DUPLICATE_VENDOR_CODE: { field: 'code', message: '이미 사용 중인 공급사 코드입니다.' },
}

export function getCreateVendorFieldError(error: unknown) {
  return CREATE_FIELD_ERROR[getErrorCode(error)]
}

export function getCreateVendorErrorMessage(error: unknown) {
  return COMMON_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 수정, 활성 변경: 그 사이 다른 사람이 먼저 고친 경우 포함
const CHANGE_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  CONCURRENT_MODIFICATION:
    '다른 사용자가 먼저 수정했습니다. 최신 정보를 확인한 뒤 다시 시도해 주세요.',
}

export function getChangeVendorErrorMessage(error: unknown) {
  return CHANGE_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
