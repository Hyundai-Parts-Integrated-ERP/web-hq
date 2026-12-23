// 에러 코드 별 화면 문구
import { getErrorCode } from '@/shared/api'

const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: '사번 또는 비밀번호가 맞지 않습니다.',
  ACCOUNT_SUSPENDED: '비활성 계정입니다. 관리자에게 문의 해주세요.',
  NETWORK_ERROR: '네트워크 연결을 확인해주세요. 입력한 내용은 그대로 있습니다.',
  TIMEOUT: '응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.',
}

const DEFAULT_ERROR_MESSAGE = '일시적인 오류가 생겼습니다. 잠시 후 다시 시도해 주세요.'

export function getLoginErrorMessage(error: unknown) {
  return LOGIN_ERROR_MESSAGES[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
