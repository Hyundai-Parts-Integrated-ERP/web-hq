import * as Sentry from '@sentry/react'
import type { ErrorEvent, EventHint } from '@sentry/react'
import { useEffect } from 'react'
import {
  createBrowserRouter,
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from 'react-router'
import type { User } from '@/entities/session'
import { getErrorCode } from '@/shared/api'

// 성능 추적 비율: 운영은 10%부터 (양과 비용을 보며 조절), 확인할 때(개발)는 전부
const PROD_TRACES_SAMPLE_RATE = 0.1
const DEV_TRACES_SAMPLE_RATE = 1.0
// 화면 녹화: 평소에는 녹화하지 않고 오류가 난 세션만 (글자, 입력값, 이미지는 모두 가림)
const REPLAY_SESSION_SAMPLE_RATE = 0
const REPLAY_ON_ERROR_SAMPLE_RATE = 1.0
// 서버 오류만 Sentry로 (4xx는 입력, 권한처럼 화면이 안내하는 정상 흐름)
const SERVER_ERROR_STATUS = 500
// 정상 흐름에서 나는 오류: 네트워크 끊김, 응답 지연, 로그인 만료(재로그인으로 처리)
const IGNORED_ERROR_CODES = ['NETWORK_ERROR', 'TIMEOUT', 'HTTP_401']
// 보내기 전에 지울 요청 헤더 (토큰, 쿠키)
const SECRET_HEADERS = ['authorization', 'cookie', 'set-cookie']

const dsn: string | undefined = import.meta.env.VITE_SENTRY_DSN
// 배포 빌드(QA, 운영)에서만 켬, 로컬 개발은 확인할 때만 VITE_SENTRY_ENABLED=true
const isEnabled = !!dsn && (import.meta.env.PROD || import.meta.env.VITE_SENTRY_ENABLED === 'true')

// 서버 응답 상태 코드 (axios 오류가 아니거나 응답이 없으면 undefined)
function getStatus(error: unknown) {
  return (error as { response?: { status?: number } } | null)?.response?.status
}

// 보내기 전: 정상 흐름 오류와 4xx는 버리고, 토큰·쿠키·이름·이메일은 지움 (사용자는 사번만)
function beforeSend(event: ErrorEvent, hint: EventHint) {
  const error = hint.originalException
  if (IGNORED_ERROR_CODES.includes(getErrorCode(error))) return null
  const status = getStatus(error)
  if (status !== undefined && status < SERVER_ERROR_STATUS) return null

  const headers = event.request?.headers
  if (headers) {
    for (const name of Object.keys(headers)) {
      if (SECRET_HEADERS.includes(name.toLowerCase())) delete headers[name]
    }
  }
  if (event.user) event.user = { id: event.user.id }
  return event
}

// 앱 시작 때 한 번 (화면을 그리기 전)
export function initSentry() {
  if (!isEnabled) return
  Sentry.init({
    dsn,
    environment:
      import.meta.env.VITE_SENTRY_ENVIRONMENT ??
      (import.meta.env.PROD ? 'production' : 'development'),
    release: import.meta.env.VITE_SENTRY_RELEASE,
    // 자동으로 모으는 개인정보 끔: 사용자 정보(IP 등), 쿠키, 요청·응답 헤더, 본문 (본문에 이름, 이메일, 재고·금액이 있음)
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] },
    integrations: [
      Sentry.reactRouterV7BrowserTracingIntegration({
        useEffect,
        useLocation,
        useNavigationType,
        createRoutesFromChildren,
        matchRoutes,
      }),
      // ERP 화면은 재고, 금액, 사람 이름이 보여서 녹화할 때 글자, 입력값, 이미지를 모두 가림
      Sentry.replayIntegration({ maskAllText: true, maskAllInputs: true, blockAllMedia: true }),
    ],
    tracesSampleRate: import.meta.env.PROD ? PROD_TRACES_SAMPLE_RATE : DEV_TRACES_SAMPLE_RATE,
    // 백엔드 Gateway가 추적 헤더(sentry-trace, baggage)를 CORS로 허용하는지 확인 전 => API 요청에 붙이지 않음
    tracePropagationTargets: [],
    replaysSessionSampleRate: REPLAY_SESSION_SAMPLE_RATE,
    replaysOnErrorSampleRate: REPLAY_ON_ERROR_SAMPLE_RATE,
    beforeSend,
  })
}

// 화면 이동을 성능 추적에 남기려면 라우터를 Sentry가 감싸야 함 (react-router v8도 v7과 같은 방식)
export const createSentryBrowserRouter = Sentry.wrapCreateBrowserRouterV7(createBrowserRouter)

// React 19 오류 훅: 잡지 못한 오류, 오류 경계(라우터 포함)가 잡은 오류, 복구된 오류를 모두 Sentry로
export const sentryRootOptions = {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}

// 로그인한 사용자: 사번, 역할, 소속 구분만 (이름, 이메일은 보내지 않음)
export function setSentryUser(user: User | null) {
  if (!user) {
    Sentry.setUser(null)
    return
  }
  Sentry.setUser({ id: user.employeeNumber })
  Sentry.setTag('role', user.role)
  Sentry.setTag('tenancy_type', user.tenancyType)
}

// 화면이 처리하는 API 오류 중 서버 오류(5xx)만 Sentry로 (QueryClient가 부름)
export function captureServerError(error: unknown) {
  const status = getStatus(error)
  if (status !== undefined && status >= SERVER_ERROR_STATUS) Sentry.captureException(error)
}
