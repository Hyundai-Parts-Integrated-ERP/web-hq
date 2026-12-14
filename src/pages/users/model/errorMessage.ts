import { getErrorCode } from '@/shared/api'

// 상태 변경, 비밀번호 재발급에서 같이 쓰는 오류 (개발 서버 Swagger 기준)
const COMMON_ERROR_MESSAGE: Record<string, string> = {
  ADMIN_NOT_MODIFIABLE: '관리자 계정은 변경할 수 없습니다.',
  USER_NOT_FOUND: '사용자를 찾을 수 없습니다.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해주세요.',
}

// 같은 상태로 바꾸는 요청은 서버가 오류 없이 처리함 => 상태 변경 전용 오류는 없음
const CHANGE_STATUS_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
}

const RESET_PASSWORD_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  SUSPENDED_USER_PASSWORD_RESET: '정지된 사용자입니다. 정지를 해제한 뒤 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export function getChangeStatusErrorMessage(error: unknown) {
  return CHANGE_STATUS_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

export function getResetPasswordErrorMessage(error: unknown) {
  return RESET_PASSWORD_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
