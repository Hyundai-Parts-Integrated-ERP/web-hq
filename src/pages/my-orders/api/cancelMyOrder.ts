import { api, ENDPOINTS } from '@/shared/api'
import type { SalesOrder } from '../model/types'

type CancelMyOrderRequest = { soNumber: string; reason: string | null }

// 승인 대기 요청 취소 : 지점은 사유 선택(500자), 본사 상세에서 봄
export async function cancelMyOrder({ soNumber, ...body }: CancelMyOrderRequest) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.cancel(soNumber), body)
  return data
}
