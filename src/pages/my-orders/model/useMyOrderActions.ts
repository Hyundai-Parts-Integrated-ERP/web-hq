import { useMutation, useQueryClient } from '@tanstack/react-query'
import { myOrderKeys } from '../api/myOrderQuery'
import { createMyOrder } from '../api/createMyOrder'
import { receiveMyOrder } from '../api/receiveMyOrder'
import { cancelMyOrder } from '../api/cancelMyOrder'

// 작성, 입고, 취소가 끝나면 지점 발주 전체(목록, 건수, 상세)를 새로 받음
// 입고 확인은 지점 재고가 늘어서 재고(["inventory"])도 함께
// 실패해도 다시 받음 => 다른 사람이 먼저 처리했으면 최신 상태가 바로 보임
function useInvalidateMyOrders() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: myOrderKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['inventory'] }),
    ])
}

export function useCreateMyOrder() {
  const invalidate = useInvalidateMyOrders()
  return useMutation({ mutationFn: createMyOrder, onSettled: invalidate })
}

export function useReceiveMyOrder() {
  const invalidate = useInvalidateMyOrders()
  return useMutation({ mutationFn: receiveMyOrder, onSettled: invalidate })
}

export function useCancelMyOrder() {
  const invalidate = useInvalidateMyOrders()
  return useMutation({ mutationFn: cancelMyOrder, onSettled: invalidate })
}
