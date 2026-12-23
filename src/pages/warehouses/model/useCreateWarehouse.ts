import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { createWarehouse } from '../api/createWarehouse'
import { warehouseKeys } from '../api/warehouseQuery'

export function useCreateWarehouse(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: createWarehouse,
    // 새 창고가 목록에 보이도록 다시 받은 뒤 모달을 닫음 (재고 화면 창고 필터도 같은 키라 같이 바뀜)
    onSuccess: async (warehouse) => {
      await queryClient.invalidateQueries({ queryKey: warehouseKeys.all })
      onSuccess()
      showToast({
        title: '창고를 등록했습니다.',
        description: `${warehouse.code} ${warehouse.name}`,
      })
    },
  })
}
