import { ErrorBoundary } from '@sentry/react'
import { RouterProvider } from 'react-router'
import ErrorFallback from './ErrorFallback'
import QueryProvider from './providers/QueryProvider'
import { router } from './router/router'

export default function App() {
  // 라우터 밖(Provider 등)에서 난 오류도 하얀 화면 대신 안내 화면으로
  return (
    <ErrorBoundary fallback={<ErrorFallback />}>
      <QueryProvider>
        <RouterProvider router={router} />
      </QueryProvider>
    </ErrorBoundary>
  )
}
