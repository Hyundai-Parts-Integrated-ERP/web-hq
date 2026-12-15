import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createUser } from '../api/createUser'
import { usersKeys } from '../api/usersQuery'

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createUser,
    // 임시 비밀번호가 담긴 결과를 캐시에 남기지 않음 (모달이 닫히면 바로 지워짐)
    gcTime: 0,
    // 새 사용자가 목록에 보이도록 목록을 다시 받음
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  })
}
