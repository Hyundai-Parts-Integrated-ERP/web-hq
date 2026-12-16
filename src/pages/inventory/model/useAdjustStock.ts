import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { adjustStock } from '../api/adjustStock'
import { inventoryKeys } from '../api/inventoryQuery'
import { formatQuantity } from './format'
import { isConcurrentModification } from './errorMessage'

export function useAdjustStock(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: adjustStock,
    // 기획: 성공하면 재고 현황으로 돌아가고 해당 재고를 갱신 + 토스트
    // 목록, 상태별 개수, 요약, 상세를 다 받은 뒤 닫아야 닫히는 순간 바뀐 수량이 보임
    onSuccess: async (stock) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      onSuccess()
      showToast({
        title: '재고를 조정했습니다.',
        description: `${stock.sku} · ${stock.warehouseName} ${formatQuantity(stock.currentQuantity)}`,
      })
    },
    // 다른 사람이 먼저 바꿨으면 현재 재고를 다시 받음 => 바뀐 값으로 예상 재고를 다시 계산
    onError: (error) => {
      if (isConcurrentModification(error)) {
        void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      }
    },
  })
}
