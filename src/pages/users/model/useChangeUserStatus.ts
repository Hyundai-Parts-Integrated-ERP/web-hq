// 상태를 변경한 후 목록과 상세를 함께 새로 고침
// usersKey.all로 무효화하면 지금 화면에 사용되는 쿼리만 다시 불러오고, 안보이는 페이지는 다음에 열 때 가져옴
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeUserStatus } from '../api/changeUserStatus'
import { usersKeys } from '../api/usersQuery'

export function useChangeUserStatus(onSuccess: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: changeUserStatus,
    onSuccess: async () => {
      // 목록을 다 불러온 뒤, 모달을 닫아야 닫히는 순간 배지가 이미 변경 되어 있음
      await queryClient.invalidateQueries({
        queryKey: usersKeys.all,
      })
      onSuccess()
    },
    // 실패해도 목록을 새로 고침 => 다른 관리자가 먼저 바꾼 경우 바뀐 상태가 바로 보임
    onError: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  })
}
