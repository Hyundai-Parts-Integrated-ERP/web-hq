import axios, { type InternalAxiosRequestConfig } from 'axios'
import { ENDPOINTS } from './endpoints'

//해당 ts는 백엔드와 통신하는 창구
const REQUEST_TIMEOUT_MS = 10_000

//백엔드 공통 에러 응답 형식
export type ApiError = {
  code: string
  message: string
  traceId?: string // 해당 형식이 존재할 수도 없을 수도 있음을 의미
  errors?: { field: string; reason: string }[] // 어느 값이 왜 틀렸는지 (있을 때만 옴)
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '', // 모든 요청 주소 앞에 붙는 서버 주소(.env에 서버 주소를 넣어두면 서버변경이 용이해짐)
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true, // 리프레시 토큰 쿠키를 주고 받기 위해 필요
})

// 액세스 토큰은 메모리에만 보관(새로고침 시, 사라지고 쿠키로 다시 발급받음)
let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  // 로그인에 성공하면 setAccessToken(string)
  accessToken = token // 로그인에 실패하면 null
}

// 로그인·재발급은 토큰 없이 보냄 (만료된 토큰이 붙으면 게이트웨이가 쿠키를 보기 전에 막음)
// 첫 로그인 비밀번호 변경도 토큰 없이 사번으로 본인 확인
const NO_TOKEN_URLS: string[] = [
  ENDPOINTS.auth.login,
  ENDPOINTS.auth.refresh,
  ENDPOINTS.auth.initialPassword,
]

// 요청마다 토큰 자동 첨부 (비밀번호를 변경하고 바로 메인 페이지로 리다이렉트 하기 위한 코드)
api.interceptors.request.use((config) => {
  const isNoTokenUrl = NO_TOKEN_URLS.includes(config.url ?? '')
  if (accessToken && !isNoTokenUrl) config.headers.Authorization = `Bearer ${accessToken}` //요청이 나가기 직전에 끼어들기전에 요청을 고치는 함수
  return config
})

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

//로그인, 재발급은 401이 나도 재시도 하지 않음
// 첫 로그인 비밀번호 변경은 임시 비밀번호가 틀리면 401 => 재발급하지 않고 폼 오류로 보여줌
const NO_RETRY_URLS: string[] = [
  ENDPOINTS.auth.login,
  ENDPOINTS.auth.refresh,
  ENDPOINTS.auth.initialPassword,
]

//동시에 여러 요청이 401이 나도 재발급은 한 번만
let refreshPromise: Promise<string> | null = null

//재발급까지 실패했을 때 할 일 (shared entities를 모르니 app에서 등록)
let onSessionExpired = () => {}

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler
}

// 리프레시 토큰은 한 번만 쓸 수 있음 => 탭 여러 개가 동시에 재발급하면 서버가 하나만 받고 나머지는 409로 막음
// 탭끼리 차례를 지켜(Web Locks) 앞 탭이 새로 받은 쿠키로 보냄, 지원하지 않으면(http 주소 등) 바로 보냄
const REFRESH_LOCK_NAME = 'refresh-token'

function requestRefresh() {
  const send = () => api.post<{ accessToken: string }>(ENDPOINTS.auth.refresh)
  return 'locks' in navigator ? navigator.locks.request(REFRESH_LOCK_NAME, send) : send()
}

export function refreshAccessToken() {
  refreshPromise ??= requestRefresh()
    .then(({ data }) => {
      setAccessToken(data.accessToken)
      return data.accessToken
    })
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)

    const config = error.config as RetryConfig | undefined
    const isUnauthorized = error.response?.status === 401

    // 재시도하면 안 되는 경우는 바로 실패로 넘김
    if (!config || !isUnauthorized || config._retry || NO_RETRY_URLS.includes(config.url ?? '')) {
      return Promise.reject(error)
    }

    // 표시를 남기고 재발급을 받음
    config._retry = true // 한 번 더 재시도
    try {
      const token = await refreshAccessToken()
      config.headers.Authorization = `Bearer ${token}` // 새 토큰으로 원래 요청을 다시 보냄
      return api(config)
    } catch (refreshError) {
      // 재발급도 실패하면 로그아웃으로 처리
      setAccessToken(null)
      onSessionExpired()
      return Promise.reject(refreshError)
    }
  },
)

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

// 응답이 없거나(연결 끊김, 시간 초과) 서버 오류(5xx)면 요청이 반영됐는지 알 수 없음
export function isResultUnknown(error: unknown) {
  if (!axios.isAxiosError(error)) return false
  return !error.response || error.response.status >= 500
}

// 서버가 오류와 함께 보낸 항목별 값과 사유 (예: 구매 주문 확정 때 단가가 바뀐 품목들), 없으면 빈 배열
export function getErrorDetails(error: unknown): { field: string; reason: string }[] {
  if (!axios.isAxiosError<ApiError>(error)) return []
  return error.response?.data?.errors ?? []
}

// 사유 글만
export const getErrorReasons = (error: unknown) => getErrorDetails(error).map((item) => item.reason)
