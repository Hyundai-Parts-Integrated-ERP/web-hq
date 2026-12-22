import { api, ENDPOINTS } from '@/shared/api'

export type InitialPasswordRequest = ChangePasswordRequest & {
  employeeNumber: string
}

// 첫 로그인 변경: 토큰이 없어서 사번 + 임시 비밀번호로 본인 확인 => 성공하면 204
export async function changeInitialPassword(body: InitialPasswordRequest) {
  await api.post(ENDPOINTS.auth.initialPassword, body)
}

export type ChangePasswordRequest = {
  currentPassword: string
  newPassword: string
}

// 성공하면 본문 없이 204로 응답
export async function changePassword(body: ChangePasswordRequest) {
  await api.patch(ENDPOINTS.user.changePassword, body)
}
