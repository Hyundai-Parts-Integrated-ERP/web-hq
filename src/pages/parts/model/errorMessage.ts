import { getErrorCode } from '@/shared/api'

// 등록, 수정, 활성 변경에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const COMMON_ERROR_MESSAGE: Record<string, string> = {
  ITEM_NOT_FOUND: '부품을 찾을 수 없습니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '권한이 없습니다. 필요하면 시스템 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

// 그 사이 다른 사람이 먼저 고친 경우 => 최신 정보를 다시 받음
// 내용이 바뀌었으면 상세 서랍은 "최신 정보 불러오기"로 바뀜, 활성 변경 모달은 최신 상태로 다시 판단
const CONCURRENT_MODIFICATION_MESSAGE =
  '다른 사용자가 먼저 수정했습니다. 최신 정보를 확인한 뒤 다시 시도해 주세요.'

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export const isConcurrentModification = (error: unknown) =>
  getErrorCode(error) === 'CONCURRENT_MODIFICATION'

// 등록: 부품코드 중복은 칸 아래, 나머지는 버튼 위
const CREATE_PART_FIELD_ERROR: Record<string, { field: 'sku'; message: string }> = {
  DUPLICATE_SKU: { field: 'sku', message: '이미 등록된 부품코드입니다.' },
}

// 등록 화면에는 바코드 칸이 없어 보내지 않지만, 서버 응답 목록에 있어서 문구를 둠
const CREATE_PART_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  DUPLICATE_BARCODE: '이미 등록된 바코드입니다. 시스템 관리자에게 문의해 주세요.',
}

export function getCreatePartFieldError(error: unknown) {
  return CREATE_PART_FIELD_ERROR[getErrorCode(error)]
}

export function getCreatePartErrorMessage(error: unknown) {
  return CREATE_PART_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 수정: 화면에 바코드 칸이 없어서 바코드 중복도 버튼 줄에 표시
const UPDATE_PART_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  CONCURRENT_MODIFICATION: CONCURRENT_MODIFICATION_MESSAGE,
  DUPLICATE_BARCODE: '다른 부품과 바코드가 겹칩니다. 시스템 관리자에게 문의해 주세요.',
}

export function getUpdatePartErrorMessage(error: unknown) {
  return UPDATE_PART_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 활성 변경
const CHANGE_ACTIVE_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  CONCURRENT_MODIFICATION: CONCURRENT_MODIFICATION_MESSAGE,
}

export function getChangeActiveErrorMessage(error: unknown) {
  return CHANGE_ACTIVE_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
