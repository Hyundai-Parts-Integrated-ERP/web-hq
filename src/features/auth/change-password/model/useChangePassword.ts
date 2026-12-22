// 비밀번호 변경 후 새 비밀번호로 바로 다시 로그인 => 사용자가 로그인을 두 번 하지 않도록
// 서버가 비밀번호를 바꾸면 refresh token을 모두 폐기해서, 다시 로그인하지 않으면 새로고침 때 로그아웃됨
import { useAtom } from 'jotai'
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { login, myInfoQueryOptions, userAtom } from '@/entities/session'
import { setAccessToken } from '@/shared/api'
import {
  changeInitialPassword,
  changePassword,
  type ChangePasswordRequest,
} from '../api/changePassword'
import type { ChangePasswordMode } from './types'

const CHANGE_PASSWORD_MUTATION_KEY = ['changePassword']

// 변경·자동 로그인이 진행 중인지 => 그동안 로그아웃·모달 닫기를 막아서
// 로그아웃 뒤에 늦게 온 자동 로그인 응답이 세션을 다시 저장하지 않게 함
export function useIsChangingPassword() {
  return useIsMutating({ mutationKey: CHANGE_PASSWORD_MUTATION_KEY }) > 0
}

export function useChangePassword(
  mode: ChangePasswordMode,
  onSuccess: (isSignedIn: boolean) => void,
) {
  const [user, setUser] = useAtom(userAtom)
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: CHANGE_PASSWORD_MUTATION_KEY,
    mutationFn: async (body: ChangePasswordRequest) => {
      if (!user) return null

      // 첫 로그인은 토큰이 없어서 사번을 같이 보냄, 마이페이지는 기존처럼 토큰으로
      if (mode === 'first') {
        await changeInitialPassword({ ...body, employeeNumber: user.employeeNumber })
      } else {
        await changePassword(body)
      }

      // 비밀번호는 이미 바뀌었으므로 자동 로그인 실패를 폼 오류로 보여주지 않음
      // (오류로 보여주면 사용자가 다시 제출했을 때 현재 비밀번호가 틀리게 됨)
      try {
        const session = await login({
          employeeNumber: user.employeeNumber,
          password: body.newPassword,
        })
        // 토큰이 없으면(그 사이 비밀번호가 다시 초기화돼 아직 PENDING 등) 로그인된 게 아님 => 다시 로그인 안내
        return session.accessToken ? session : null
      } catch {
        return null
      }
    },
    onSuccess: (session) => {
      if (session) {
        setAccessToken(session.accessToken)
        setUser(session.user)
        // 마지막 변경일, 마지막 로그인이 바뀌어서 내 정보를 다시 불러옴
        queryClient.invalidateQueries({ queryKey: myInfoQueryOptions.queryKey })
      }
      onSuccess(session !== null)
    },
  })
}
