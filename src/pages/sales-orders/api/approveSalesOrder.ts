import { api, ENDPOINTS } from '@/shared/api'
import type { SalesOrder } from '../model/types'

// 승인 대기 => 입고 대기. 출고 창고 재고를 요청 수량만큼 예약함 (본문 없음, version 없음)
// 가용 재고가 모자라면 409 INSUFFICIENT_STOCK (errors에 "SKU@창고코드")
export async function approveSalesOrder(soNumber: string) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.approve(soNumber))
  return data
}
