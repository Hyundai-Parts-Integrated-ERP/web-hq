import axios from 'axios'

//해당 ts는 백엔드와 통신하는 창구

const REQUEST_TIMEOUT_MS = 10_000

//백엔드 공통 에러 응답 형식
export type ApiError = {
  code: string
  message: string
  traceId?: string // 해당 형식이 존재할 수도 없을 수도 있음을 의미
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '', // 모든 요청 주소 앞에 붙는 서버 주소(.env에 서버 주소를 넣어두면 서버변경이 용이해짐)
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true, // 리프레시 토큰 쿠키를 주고 받기 위해 필요
})

// 액세스 토큰은 메모리에만 보관(새로고침 시, 사라지고 쿠키로 다시 발급받음)
let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  // 로그인에 성공하면 setAccessToken(string
  accessToken = token // 로그인에 실패하면 null
}

// 요청마다 토큰 자동 첨부
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}` //요청이 나가기 직전에 끼어들기전에 요청을 고치는 함수
  return config
})

// 에러에서 백엔드 에러 코드를 꺼냄
// - 응답 자체가 없으면 NETWORK_ERROR
// - 본문 없이 상태 코드만 오면 HTTP_401 형태
// 요청이 실패했을 때 화면에 어떤 문구를 보여줄지 정하는 기준값을 돌려줌
export function getErrorCode(error: unknown): string {
  if (!axios.isAxiosError<ApiError>(error)) return 'UNKNOWN'
  if (error.code === 'ECONNABORTED') return 'TIMEOUT' // 10초 안에 응답이 없을 때

  if (!error.response) return 'NETWORK_ERROR'
  return error.response.data?.code ?? `HTTP_${error.response.status}`
}
