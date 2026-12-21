import type { ReceiveSalesOrderRequest, SalesOrder } from '../model/types'
import { api, ENDPOINTS } from '@/shared/api'

// 도착 입고 확인 (SO-06): 도착 대기(승인)만, 승인된 모든 줄의 받은 수량을 한 번씩 (0개도 가능)
// 재고 반영 결과를 모르면(503 STOCK_RESULT_PENDING) 같은 본문으로 다시 보내야 함
export async function receiveMyOrder({
  soNumber,
  request,
}: {
  soNumber: string
  request: ReceiveSalesOrderRequest
}) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.receive(soNumber), request)
  return data
}
