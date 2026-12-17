import { useMutation, useQueryClient } from '@tanstack/react-query'
import { confirmPurchaseOrder } from '../api/confirmPurchaseOrder'
import { createPurchaseOrder } from '../api/createPurchaseOrder'
import { purchaseOrderKeys } from '../api/purchaseOrderQuery'
import { updatePurchaseOrder } from '../api/updatePurchaseOrder'

// 저장, 확정이 끝나면 구매 주문 전체와 공급사 목록(입고 대기 N건)을 새로 받음
// 공급사 키는 공급사 화면(pages/vendors)과 같은 ['vendors'] (페이지끼리 import하지 않아서 값으로 적음)
function useInvalidatePurchaseOrders() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['vendors'] }),
    ])
}

export function useCreatePurchaseOrder() {
  const invalidate = useInvalidatePurchaseOrders()
  return useMutation({ mutationFn: createPurchaseOrder, onSuccess: invalidate })
}

export function useUpdatePurchaseOrder() {
  const invalidate = useInvalidatePurchaseOrders()
  // 실패해도 다시 받음 => 다른 사람이 먼저 고쳤으면 최신 version이 바로 들어옴
  return useMutation({ mutationFn: updatePurchaseOrder, onSettled: invalidate })
}

export function useConfirmPurchaseOrder() {
  const invalidate = useInvalidatePurchaseOrders()
  return useMutation({ mutationFn: confirmPurchaseOrder, onSettled: invalidate })
}
