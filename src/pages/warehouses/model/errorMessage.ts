import { getErrorCode } from '@/shared/api'

// 등록, 수정, 활성 변경에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const COMMON_ERROR_MESSAGE: Record<string, string> = {
  WAREHOUSE_NOT_FOUND: '창고를 찾을 수 없습니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

// 그 사이 다른 사람이 먼저 고친 경우 => 최신 정보를 다시 받음
const CONCURRENT_MODIFICATION_MESSAGE =
  '다른 사용자가 먼저 수정했습니다. 최신 정보를 확인한 뒤 다시 시도해 주세요.'

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export const isConcurrentModification = (error: unknown) =>
  getErrorCode(error) === 'CONCURRENT_MODIFICATION'

// 이름 중복: 서버가 등록·수정 모두 409로 막음 (inventory #85) => 창고명 칸 아래
const DUPLICATE_NAME_ERROR = {
  field: 'name',
  message: '이미 사용 중인 창고명입니다.',
} as const

// 등록: 코드·이름 중복은 칸 아래, 나머지는 버튼 위
const CREATE_FIELD_ERROR: Record<string, { field: 'code' | 'name'; message: string }> = {
  DUPLICATE_WAREHOUSE_CODE: { field: 'code', message: '이미 사용 중인 창고 코드입니다.' },
  DUPLICATE_WAREHOUSE_NAME: DUPLICATE_NAME_ERROR,
}

export function getCreateWarehouseFieldError(error: unknown) {
  return CREATE_FIELD_ERROR[getErrorCode(error)]
}

export function getCreateWarehouseErrorMessage(error: unknown) {
  return COMMON_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

const UPDATE_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  CONCURRENT_MODIFICATION: CONCURRENT_MODIFICATION_MESSAGE,
}

// 수정: 이름 중복은 칸 아래, 나머지는 버튼 위
const UPDATE_FIELD_ERROR: Record<string, { field: 'name'; message: string }> = {
  DUPLICATE_WAREHOUSE_NAME: DUPLICATE_NAME_ERROR,
}

export function getUpdateWarehouseFieldError(error: unknown) {
  return UPDATE_FIELD_ERROR[getErrorCode(error)]
}

export function getUpdateWarehouseErrorMessage(error: unknown) {
  return UPDATE_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 활성 변경: 마지막 활성 권역 창고는 서버가 막음
const CHANGE_ACTIVE_ERROR_MESSAGE: Record<string, string> = {
  ...UPDATE_ERROR_MESSAGE,
  LAST_HQ_WAREHOUSE: '마지막 남은 활성 권역 창고는 비활성으로 바꿀 수 없습니다.',
}

export function getChangeWarehouseActiveErrorMessage(error: unknown) {
  return CHANGE_ACTIVE_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
