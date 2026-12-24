import { StrictMode } from 'react'
import { initSentry, sentryRootOptions, setSentryUser } from './sentry'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
// 글꼴: 92조각으로 나눈 Pretendard => 화면에 쓰인 글자가 든 조각만 받음 (전체 2MB 대신)
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import App from './App'
import { restoreSession, userAtom } from '@/entities/session'
import { setSessionExpiredHandler } from '@/shared/api'
import { getDefaultStore } from 'jotai'

// 화면을 그리기 전에 Sentry부터 켬 (배포 빌드만, 로컬은 VITE_SENTRY_ENABLED=true일 때)
initSentry()

// 개발 모드에서만 MSW 를 켬 배포 빌드에는 포함되지 않음
async function enableMocking() {
  if (!import.meta.env.DEV) return
  if (import.meta.env.VITE_USE_MOCK === 'false') return
  const { worker } = await import('@/shared/api/mocks') // 실제 서버 연동
  await worker.start({ onUnhandledFrame: 'bypass' })
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('#root 요소를 찾을 수 없습니다.')

// 토큰 재발급까지 실패하면 로그인 상태를 비움 => 라우터가 로그인 화면으로 보냄
setSessionExpiredHandler(() => getDefaultStore().set(userAtom, null))

// 로그인, 로그아웃 때마다 Sentry 사용자(사번)를 바꿈 => 오류가 누구 화면에서 났는지 알 수 있게
const store = getDefaultStore()
store.sub(userAtom, () => setSentryUser(store.get(userAtom)))

// MSW를 켠 다음 로그인 상태를 복원하고, 그 뒤에 화면을 그림
enableMocking()
  .then(restoreSession)
  .then(() => {
    setSentryUser(store.get(userAtom)) // 새로고침 뒤 복원된 로그인
    createRoot(rootElement, sentryRootOptions).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
