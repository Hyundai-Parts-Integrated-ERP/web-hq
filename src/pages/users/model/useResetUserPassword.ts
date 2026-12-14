import { useMutation, useQueryClient } from '@tanstack/react-query'
import { resetUserPassword } from '../api/resetUserPassword'
import { usersKeys } from '../api/usersQuery'

export function useResetUserPassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: resetUserPassword,
    // 임시 비밀번호가 담긴 결과를 캐시에 남기지 않음(기본은 5분 보관)
    // 모달이 닫혀 이 훅을 쓰는 컴포넌트가 사라지면 바로 지워짐
    gcTime: 0,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  })
}
