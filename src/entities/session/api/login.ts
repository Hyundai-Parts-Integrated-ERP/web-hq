// 로그인 요청은 로그인 화면과 비밀번호 변경 후 자동 로그인에서 같이 써서 session에 둠
import { api, ENDPOINTS } from '@/shared/api'
import type { User } from '../model/types'

type LoginRequest = {
  employeeNumber: string
  password: string
}

//웹 로그인 응답 = HttpOnly 쿠키로 옴
type LoginResponse = {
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
