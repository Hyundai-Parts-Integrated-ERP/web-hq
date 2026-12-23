// 로그인 요청은 로그인 화면과 비밀번호 변경 후 자동 로그인에서 같이 써서 session에 둠
import { api, ENDPOINTS } from '@/shared/api'
import type { User } from '../model/types'

type LoginRequest = {
  employeeNumber: string
  password: string
}

//웹 로그인 응답 = HttpOnly 쿠키로 옴
type LoginResponse = {
  accessToken: string | null // 첫 로그인(PENDING)이면 비밀번호를 변경하기 전까지 해당 API 를 사용할 수 없음
  tokenType: string | null
  expiresIn: number
  passwordChangeRequired: boolean
  user: User
}

export async function login(body: LoginRequest) {
  const { data } = await api.post<LoginResponse>(ENDPOINTS.auth.login, body)
  return data
}
