//비밀번호 변경 + 성공 시 계정 상태를 ACTIVE로 변경하고 첫 화면으로 이동
import { useSetAtom } from 'jotai'
import { userAtom } from '@/entities/session'
import { useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { ROUTES } from '@/shared/config'
import { changePassword } from '../api/changePassword'

export function useChangePassword() {
  const setUser = useSetAtom(userAtom) // 현재값을 받아와서 새 값으로 만듬
  const navigate = useNavigate()

  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      // 다른 정보는 변경하지 않고 상태만 변경
      setUser((prev) => (prev ? { ...prev, status: 'ACTIVE' } : prev))
      navigate(ROUTES.home, { replace: true })
    },
  })
}
