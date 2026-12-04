import type { User } from '@/entities/session'
import { api, ENDPOINTS } from '@/shared/api'

export type LoginRequest = {
  employeeNumber: string
  password: string
}

//웹 로그인 응답 = HttpOnly 쿠키로 옴
export type LoginResponse = {
  accessToken: string
  tokenType: string
  expiresIn: number
  passwordChangeRequired: boolean
  user: User
}

export async function login(body: LoginRequest) {
  const { data } = await api.post<LoginResponse>(ENDPOINTS.auth.login, body)
  return data
}
