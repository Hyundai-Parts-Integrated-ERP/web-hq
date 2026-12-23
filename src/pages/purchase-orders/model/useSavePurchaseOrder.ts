import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelPurchaseOrder } from '../api/cancelPurchaseOrder'
import { confirmPurchaseOrder } from '../api/confirmPurchaseOrder'
import { createPurchaseOrder } from '../api/createPurchaseOrder'
import { purchaseOrderKeys } from '../api/purchaseOrderQuery'
import { receivePurchaseOrder } from '../api/receivePurchaseOrder'
import { updatePurchaseOrder } from '../api/updatePurchaseOrder'

// 저장, 확정, 입고, 취소가 끝나면 구매 주문 전체와 공급사 목록(입고 대기 N건), 재고를 새로 받음
// 공급사, 재고 키는 그 화면(pages/vendors, pages/inventory)과 같은 값 (페이지끼리 import하지 않아서 값으로 적음)
// 재고: 입고하면 입고 창고 재고와 변동 이력이 바뀜
function useInvalidatePurchaseOrders() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['vendors'] }),
      queryClient.invalidateQueries({ queryKey: ['inventory'] }),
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

// 입고, 취소도 실패하면 다시 받음 => 다른 사람이 먼저 처리했으면 최신 상태가 바로 보임
export function useReceivePurchaseOrder() {
  const invalidate = useInvalidatePurchaseOrders()
  return useMutation({ mutationFn: receivePurchaseOrder, onSettled: invalidate })
}

export function useCancelPurchaseOrder() {
  const invalidate = useInvalidatePurchaseOrders()
  return useMutation({ mutationFn: cancelPurchaseOrder, onSettled: invalidate })
}
