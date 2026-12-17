import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { createVendor } from '../api/createVendor'
import { vendorKeys } from '../api/vendorQuery'

export function useCreateVendor(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: createVendor,
    // 새 공급사가 목록에 보이도록 다시 받은 뒤 모달을 닫음
    onSuccess: async (vendor) => {
      await queryClient.invalidateQueries({ queryKey: vendorKeys.all })
      onSuccess()
      showToast({ title: '공급사를 등록했습니다.', description: `${vendor.code} ${vendor.name}` })
    },
  })
}
