import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { updateWarehouse } from '../api/updateWarehouse'
import { warehouseKeys } from '../api/warehouseQuery'
import { isConcurrentModification } from './errorMessage'

export function useUpdateWarehouse(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: updateWarehouse,
    onSuccess: async (warehouse) => {
      await queryClient.invalidateQueries({ queryKey: warehouseKeys.all })
      onSuccess()
      showToast({
        title: '창고 정보를 저장했습니다.',
        description: `${warehouse.code} ${warehouse.name}`,
      })
    },
    // 다른 사람이 먼저 고쳤으면 최신 정보(새 version)를 다시 받음 => 안내를 보고 다시 저장할 수 있게
    onError: (error) => {
      if (isConcurrentModification(error)) {
        void queryClient.invalidateQueries({ queryKey: warehouseKeys.all })
      }
    },
  })
}
