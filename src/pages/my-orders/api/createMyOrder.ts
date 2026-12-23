import type { CreateSalesOrderRequest, SalesOrder } from '../model/types'
import { api, ENDPOINTS } from '@/shared/api'

// 발주 요청 작성 (SO-05): 항상 승인 대기로 저장, 출고 창고는 서버가 지점 담당 창고로 정함
// 같은 키, 같은 본문이면 서버에서 계속 새로운 것을 만들지 않고 동일한 결과를 돌려줌 => 두 번 눌러도 요청은 하나
export async function createMyOrder({
  request,
  idempotencyKey,
}: {
  request: CreateSalesOrderRequest
  idempotencyKey: string
}) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.list, request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data
}
