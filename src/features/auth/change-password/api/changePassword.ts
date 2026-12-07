import { api, ENDPOINTS } from '@/shared/api'

export type ChangePasswordRequest = {
  currentPassword: string
  newPassword: string
}

// 성공하면 본문 없이 204로 응답
export async function changePassword(body: ChangePasswordRequest) {
  await api.patch(ENDPOINTS.user.changePassword, body)
}
