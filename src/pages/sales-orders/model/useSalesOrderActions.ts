import { useMutation, useQueryClient } from '@tanstack/react-query'
import { approveSalesOrder } from '../api/approveSalesOrder'
import { cancelSalesOrder } from '../api/cancelSalesOrder'
import { rejectSalesOrder } from '../api/rejectSalesOrder'
import { salesOrderKeys } from '../api/salesOrderQuery'

// 승인, 거절, 취소가 끝나면 지점 발주 전체와 재고를 새로 받음
// 재고 키는 재고 화면(pages/inventory)과 같은 값 (페이지끼리 import하지 않아서 값으로 적음)
// 재고: 승인하면 출고 창고 예약이 늘고, 승인 건을 취소하면 예약이 풀림
// 실패해도 다시 받음 => 다른 사람이 먼저 처리했으면 최신 상태가 바로 보임
function useInvalidateSalesOrders() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: salesOrderKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['inventory'] }),
    ])
}

export function useApproveSalesOrder() {
  const invalidate = useInvalidateSalesOrders()
  return useMutation({ mutationFn: approveSalesOrder, onSettled: invalidate })
}

export function useRejectSalesOrder() {
  const invalidate = useInvalidateSalesOrders()
  return useMutation({ mutationFn: rejectSalesOrder, onSettled: invalidate })
}

export function useCancelSalesOrder() {
  const invalidate = useInvalidateSalesOrders()
  return useMutation({ mutationFn: cancelSalesOrder, onSettled: invalidate })
}
