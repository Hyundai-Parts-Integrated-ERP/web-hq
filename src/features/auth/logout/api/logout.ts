import { api, ENDPOINTS } from '@/shared/api'

/** 서버가 refresh token 쿠키를 지우고 204로 응답 */
export async function logout() {
  await api.post(ENDPOINTS.auth.logout)
}
