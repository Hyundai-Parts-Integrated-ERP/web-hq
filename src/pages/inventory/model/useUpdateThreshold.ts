import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { inventoryKeys } from '../api/inventoryQuery'
import { updateThreshold } from '../api/updateThreshold'

export function useUpdateThreshold(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: updateThreshold,
    // 안전재고가 바뀌면 상태(정상, 부족)도 바뀔 수 있어 목록, 상태별 개수, 요약, 상세를 다시 받음
    onSuccess: async (stock) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      onSuccess()
      showToast({
        title: '안전재고를 저장했습니다.',
        description: `${stock.sku} · ${stock.warehouseName}`,
      })
    },
  })
}
