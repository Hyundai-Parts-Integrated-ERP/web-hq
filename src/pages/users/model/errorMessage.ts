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

// 칸 아래에 보여줄 오류 => 어느 칸이 문제인지 바로 알 수 있게
type CreateUserField = 'employeeNumber' | 'email'

const CREATE_USER_FIELD_ERROR: Record<string, { field: CreateUserField; message: string }> = {
  DUPLICATE_EMPLOYEE_NUMBER: { field: 'employeeNumber', message: '이미 사용 중인 사번입니다.' },
  DUPLICATE_EMAIL: { field: 'email', message: '이미 등록된 이메일입니다.' },
}

// 버튼 위에 보여줄 오류
const CREATE_USER_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  ROLE_TENANCY_MISMATCH: '역할과 소속이 맞지 않습니다. 다시 선택해 주세요.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '사용자를 등록할 권한이 없습니다.',
}

export function getCreateUserFieldError(error: unknown) {
  return CREATE_USER_FIELD_ERROR[getErrorCode(error)]
}

export function getCreateUserErrorMessage(error: unknown) {
  return CREATE_USER_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}

// 사용자 정보 수정: 이메일 중복은 칸 아래, 나머지는 버튼 줄 위
const UPDATE_USER_FIELD_ERROR: Record<string, { field: 'email'; message: string }> = {
  DUPLICATE_EMAIL: { field: 'email', message: '이미 등록된 이메일입니다.' },
}

const UPDATE_USER_ERROR_MESSAGE: Record<string, string> = {
  ...COMMON_ERROR_MESSAGE,
  ROLE_TENANCY_MISMATCH: '역할과 소속이 맞지 않습니다. 다시 선택해 주세요.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  FORBIDDEN: '사용자 정보를 수정할 권한이 없습니다.',
}

export function getUpdateUserFieldError(error: unknown) {
  return UPDATE_USER_FIELD_ERROR[getErrorCode(error)]
}

export function getUpdateUserErrorMessage(error: unknown) {
  return UPDATE_USER_ERROR_MESSAGE[getErrorCode(error)] ?? DEFAULT_ERROR_MESSAGE
}
