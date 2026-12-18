import { api, ENDPOINTS } from '@/shared/api'
import type { PurchaseOrder } from '../model/types'

export type PurchaseOrderLineRequest = { sku: string; quantity: number }

export type CreatePurchaseOrderRequest = {
  vendorCode: string
  warehouseCode: string
  expectedDate: string | null
  memo: string | null
  confirm: boolean // true면 바로 확정(CONFIRMED)으로 저장
  lines: PurchaseOrderLineRequest[]
}

// 같은 키, 같은 본문이면 서버가 새로 만들지 않고 이전 결과를 돌려줌 => 두 번 눌러도 주문은 하나
export async function createPurchaseOrder({
  request,
  idempotencyKey,
}: {
  request: CreatePurchaseOrderRequest
  idempotencyKey: string
}) {
  const { data } = await api.post<PurchaseOrder>(ENDPOINTS.purchaseOrder.create, request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data
}
