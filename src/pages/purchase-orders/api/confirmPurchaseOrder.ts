import { api, ENDPOINTS } from '@/shared/api'
import type { PurchaseOrder } from '../model/types'

type ConfirmPurchaseOrderRequest = { poNumber: string; version: number }

// 작성 중(DRAFT) => 입고 대기(CONFIRMED). 확정 후에는 수정할 수 없음
export async function confirmPurchaseOrder({ poNumber, version }: ConfirmPurchaseOrderRequest) {
  const { data } = await api.post<PurchaseOrder>(ENDPOINTS.purchaseOrder.confirm(poNumber), {
    version,
  })
  return data
}
