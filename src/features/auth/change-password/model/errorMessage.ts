import { getErrorCode } from '@/shared/api'

const CHANGE_PASSWORD_ERROR_MESSAGE: Record<string, string> = {
  INVALID_CURRENT_PASSWORD: '현재 비밀번호가 맞지 않습니다.',
  SAME_AS_CURRENT_PASSWORD: '새 비밀번호가 현재 비밀번호와 같습니다.',
  // 첫 로그인 변경 API는 현재 비밀번호가 틀리면 로그인과 같은 코드로 응답
  INVALID_CREDENTIALS: '현재 비밀번호가 맞지 않습니다.',
  PASSWORD_CHANGE_NOT_REQUIRED: '이미 비밀번호를 변경한 계정입니다. 다시 로그인해 주세요.',
  ACCOUNT_SUSPENDED: '정지된 계정입니다. 관리자에게 문의해 주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해주세요.',
}

const DEFAULT_PASSWORD_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

export function getChangePasswordErrorMessage(error: unknown) {
  return CHANGE_PASSWORD_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_PASSWORD_ERROR_MESSAGE
}
