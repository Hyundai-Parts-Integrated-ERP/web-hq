import { useEffect, useState, type ReactNode } from 'react'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import { captureServerError } from '../sentry'

type Props = {
  children: ReactNode
}

export default function QueryProvider({ children }: Props) {
  // 조회, 저장 실패는 화면이 문구로 안내하고, 그중 서버 오류(5xx)만 Sentry로도 보냄
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: captureServerError }),
        mutationCache: new MutationCache({ onError: captureServerError }),
        // 인터넷이 끊겼을 때 저장을 미뤄 두지 않고 바로 실패로 안내
        // => 기본값은 연결될 때까지 멈춰 있다가, 돌아오면 사용자가 모르는 사이 저장됨
        defaultOptions: { mutations: { networkMode: 'always' } },
      }),
  )

  // 로그인 상태가 비면(토큰 재발급 실패로 세션 만료 등) 받아 둔 서버 데이터를 모두 지움
  // => 같은 탭에서 다른 계정으로 로그인해도 앞 계정의 목록, 상세가 잠깐이라도 보이지 않게
  // 로그아웃 버튼은 이미 지우고 있고, 이건 세션 만료처럼 버튼을 거치지 않는 경우까지 막음
  const isLoggedIn = useAtomValue(userAtom) !== null
  useEffect(() => {
    if (!isLoggedIn) queryClient.clear()
  }, [isLoggedIn, queryClient])

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
