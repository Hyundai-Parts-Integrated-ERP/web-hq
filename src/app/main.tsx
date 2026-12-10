import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/fonts.css'
import App from './App'
import { restoreSession, userAtom } from '@/entities/session'
import { setSessionExpiredHandler } from '@/shared/api'
import { getDefaultStore } from 'jotai'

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

// MSW를 켠 다음 로그인 상태를 복원하고, 그 뒤에 화면을 그림
enableMocking()
  .then(restoreSession)
  .then(() => {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
