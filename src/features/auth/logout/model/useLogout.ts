// 로그아웃 요청 후 토큰, 사용자 정보, 서버 데이터 캐시를 모두 비우고 로그인 화면으로 이동
import { useSetAtom } from 'jotai'
import { userAtom } from '@/entities/session'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { setAccessToken } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { logout } from '../api/logout'

export function useLogout() {
  const setUser = useSetAtom(userAtom)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: logout,
    // 서버 요청이 실패해도(토큰 만료, 네트워크 오류) 화면에서는 로그아웃 시킴
    onSettled: () => {
      setAccessToken(null)
      setUser(null)
      queryClient.clear()
      navigate(ROUTES.login, { replace: true })
    },
  })
}
