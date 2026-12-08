// 비밀번호 변경 요청. 성공한 뒤의 동작(완료 안내, 다시 로그인)은 쓰는 곳에서 정함
import { useMutation } from '@tanstack/react-query'
import { changePassword } from '../api/changePassword'

export function useChangePassword(onSuccess: () => void) {
  return useMutation({
    mutationFn: changePassword,
    onSuccess,
  })
}
