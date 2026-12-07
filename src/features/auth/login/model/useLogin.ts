// 로그인 요청 + 성공 시 토큰 사용자 저장 후 화면 이동
import { userAtom } from '@/entities/session'
import { useSetAtom } from 'jotai'
import { useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { login } from '../api/login'
import { setAccessToken } from '@/shared/api'
import { ROUTES } from '@/shared/config'

export function useLogin() {
  const setUser = useSetAtom(userAtom) // 값을 저장하고
  const navigate = useNavigate()

  return useMutation({
    // 데이터를 바꾸는 요청을 사용 => 로딩 상태와 오류 상태를 알아서 관리
    mutationFn: login,
    onSuccess: ({ accessToken, user, passwordChangeRequired }) => {
      setAccessToken(accessToken)
      setUser(user)
      // 첫 로그인 또는 비밀번호 초기화 후이면 비밀번호 변경 부터
      navigate(passwordChangeRequired ? ROUTES.changePassword : ROUTES.home, { replace: true }) //뒤로 가기를 눌러도 로그인 화면으로 돌아가지 않음
    },
  })
}
