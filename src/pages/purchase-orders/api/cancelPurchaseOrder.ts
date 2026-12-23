import { api, ENDPOINTS } from '@/shared/api'
import type { PurchaseOrder } from '../model/types'

type CancelPurchaseOrderRequest = { poNumber: string; version: number; reason: string }

// 작성 중, 입고 대기 => 취소. ADMIN, HQ_MANAGER만 (HQ_STAFF는 403)
export async function cancelPurchaseOrder({ poNumber, ...body }: CancelPurchaseOrderRequest) {
  const { data } = await api.post<PurchaseOrder>(ENDPOINTS.purchaseOrder.cancel(poNumber), body)
  return data
}
