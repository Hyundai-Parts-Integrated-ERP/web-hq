import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { partsKeys } from '../api/partsQuery'
import { updatePart } from '../api/updatePart'
import { isConcurrentModification } from './errorMessage'

export function useUpdatePart(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: updatePart,
    onSuccess: async (part) => {
      // 응답으로 수정된 부품(올라간 version 포함)이 옴 => 상세 캐시는 바로 바꾸고, 목록은 다시 받음
      queryClient.setQueryData(partsKeys.detail(part.sku), part)
      await queryClient.invalidateQueries({ queryKey: partsKeys.all })
      onSuccess()
      showToast({ title: '부품 정보를 저장했습니다.', description: part.sku })
    },
    // 다른 사람이 먼저 고쳤으면 최신 정보(새 version)를 다시 받음 => 안내를 보고 다시 저장할 수 있게
    onError: (error) => {
      if (isConcurrentModification(error)) {
        void queryClient.invalidateQueries({ queryKey: partsKeys.all })
      }
    },
  })
}
