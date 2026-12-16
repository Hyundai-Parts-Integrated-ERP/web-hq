import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { changePartActive } from '../api/changePartActive'
import { partsKeys } from '../api/partsQuery'

export function useChangePartActive(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: changePartActive,
    onSuccess: async (part) => {
      queryClient.setQueryData(partsKeys.detail(part.sku), part)
      // 목록을 다 받은 뒤 모달을 닫아야 닫히는 순간 배지가 이미 바뀌어 있음
      await queryClient.invalidateQueries({ queryKey: partsKeys.all })
      onSuccess()
      showToast({
        title: part.active ? '부품을 다시 활성으로 바꿨습니다.' : '부품을 비활성으로 바꿨습니다.',
        description: part.sku,
      })
    },
    // 실패해도 다시 받음 => 다른 사람이 먼저 바꾼 경우 바뀐 상태가 바로 보임
    onError: () => queryClient.invalidateQueries({ queryKey: partsKeys.all }),
  })
}
