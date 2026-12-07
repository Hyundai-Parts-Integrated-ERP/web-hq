import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/fonts.css'
import App from './App'
import { restoreSession } from '@/entities/session'

// 개발 모드에서만 MSW 를 켬 배포 빌드에는 포함되지 않음
async function enableMocking() {
  if (!import.meta.env.DEV) return
  const { worker } = await import('@/shared/api/mocks')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('#root 요소를 찾을 수 없습니다.')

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
