// 임시 비밀번호는 이 응답에서 한 번만 받음
// 유효 기간 없음: 관리자가 직접 전달하고, 첫 로그인 때 바로 새 비밀번호로 바꾸게 함
import { api, ENDPOINTS } from '@/shared/api'

export type ResetUserPasswordResponse = {
  temporaryPassword: string
}

export async function resetUserPassword(employeeNumber: string) {
  const { data } = await api.post<ResetUserPasswordResponse>(
    ENDPOINTS.adminUser.resetPassword(employeeNumber),
  )
  return data
}
