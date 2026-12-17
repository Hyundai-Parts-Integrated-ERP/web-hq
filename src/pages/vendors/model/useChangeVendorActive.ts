import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { changeVendorActive } from '../api/changeVendorActive'
import { vendorKeys } from '../api/vendorQuery'

export function useChangeVendorActive(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: changeVendorActive,
    // 목록, 상세를 다 받은 뒤 모달을 닫아야 닫히는 순간 배지가 이미 바뀌어 있음
    onSuccess: async (vendor) => {
      await queryClient.invalidateQueries({ queryKey: vendorKeys.all })
      onSuccess()
      showToast({
        title: vendor.active
          ? '공급사를 다시 활성으로 바꿨습니다.'
          : '공급사를 비활성으로 바꿨습니다.',
        description: `${vendor.code} ${vendor.name}`,
      })
    },
    // 실패해도 다시 받음 => 다른 사람이 먼저 바꾼 경우 바뀐 상태가 바로 보임
    onError: () => queryClient.invalidateQueries({ queryKey: vendorKeys.all }),
  })
}
