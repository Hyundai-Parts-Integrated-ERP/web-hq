import { api, ENDPOINTS } from '@/shared/api'
import type { SalesOrder } from '../model/types'

type CancelSalesOrderRequest = { soNumber: string; reason: string }

// 입고 대기 => 취소. 예약한 출고 창고 재고가 풀림 (본사는 사유 필수, 500자)
export async function cancelSalesOrder({ soNumber, ...body }: CancelSalesOrderRequest) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.cancel(soNumber), body)
  return data
}
