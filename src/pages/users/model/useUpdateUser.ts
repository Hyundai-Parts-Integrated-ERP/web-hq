import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateUser } from '../api/updateUser'
import { usersKeys } from '../api/usersQuery'

export function useUpdateUser(onSuccess: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUser,
    onSuccess: async (user) => {
      // 응답으로 수정된 상세가 옴 => 상세 캐시는 바로 바꾸고, 목록은 다시 불러옴
      // 목록을 다 불러온 뒤 서랍을 닫아야 닫히는 순간 목록이 이미 변경 되어 있음
      queryClient.setQueryData(usersKeys.detail(user.employeeNumber), user)
      await queryClient.invalidateQueries({ queryKey: usersKeys.all })
      onSuccess()
    },
  })
}
