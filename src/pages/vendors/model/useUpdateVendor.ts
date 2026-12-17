import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { updateVendor } from '../api/updateVendor'
import { vendorKeys } from '../api/vendorQuery'
import { isConcurrentModification } from './errorMessage'

export function useUpdateVendor(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: updateVendor,
    onSuccess: async (vendor) => {
      await queryClient.invalidateQueries({ queryKey: vendorKeys.all })
      onSuccess()
      showToast({
        title: '공급사 정보를 저장했습니다.',
        description: `${vendor.code} ${vendor.name}`,
      })
    },
    // 다른 사람이 먼저 고쳤으면 최신 상세(새 version)를 다시 받음 => 모달이 "최신 정보 불러오기"를 보여줌
    onError: (error) => {
      if (isConcurrentModification(error)) {
        void queryClient.invalidateQueries({ queryKey: vendorKeys.all })
      }
    },
  })
}
