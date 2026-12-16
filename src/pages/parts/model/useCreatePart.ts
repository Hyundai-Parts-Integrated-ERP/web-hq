import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui/toast'
import { createPart } from '../api/createPart'
import { partsKeys } from '../api/partsQuery'

export function useCreatePart(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation({
    mutationFn: createPart,
    // 새 부품이 목록에 보이도록 다시 받은 뒤 모달을 닫음
    onSuccess: async (part) => {
      await queryClient.invalidateQueries({ queryKey: partsKeys.all })
      onSuccess()
      showToast({ title: '부품을 등록했습니다.', description: part.sku })
    },
  })
}
