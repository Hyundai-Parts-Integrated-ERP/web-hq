import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { changeWarehouseActive } from '../api/changeWarehouseActive'
import { warehouseKeys } from '../api/warehouseQuery'

export function useChangeWarehouseActive(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: changeWarehouseActive,
    // 목록을 다 받은 뒤 모달을 닫아야 닫히는 순간 배지가 이미 바뀌어 있음
    onSuccess: async (warehouse) => {
      await queryClient.invalidateQueries({ queryKey: warehouseKeys.all })
      onSuccess()
      showToast({
        title: warehouse.active
          ? '창고를 다시 활성으로 바꿨습니다.'
          : '창고를 비활성으로 바꿨습니다.',
        description: `${warehouse.code} ${warehouse.name}`,
      })
    },
    // 실패해도 다시 받음 => 다른 사람이 먼저 바꾼 경우 바뀐 상태가 바로 보임
    onError: () => queryClient.invalidateQueries({ queryKey: warehouseKeys.all }),
  })
}
