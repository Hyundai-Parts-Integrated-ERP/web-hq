import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/fonts.css'
import App from './App'

// 개발 모드에서만 MSW 를 켬 배포 빌드에는 포함되지 않음
async function enableMocking() {
  if (!import.meta.env.DEV) return
  const { worker } = await import('@/shared/api/mocks')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('#root 요소를 찾을 수 없습니다.')

enableMocking().then(() => {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
