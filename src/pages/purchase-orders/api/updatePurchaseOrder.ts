import { api, ENDPOINTS } from '@/shared/api'
import type { PurchaseOrder } from '../model/types'
import type { PurchaseOrderLineRequest } from './createPurchaseOrder'

export type UpdatePurchaseOrderRequest = {
  vendorCode: string
  warehouseCode: string
  expectedDate: string | null
  memo: string | null
  version: number
  lines: PurchaseOrderLineRequest[]
}

// 작성 중(DRAFT)인 주문만, 보낸 내용으로 통째로 바뀜 (보내지 않은 줄은 지워짐)
export async function updatePurchaseOrder({
  poNumber,
  ...request
}: UpdatePurchaseOrderRequest & { poNumber: string }) {
  const { data } = await api.put<PurchaseOrder>(ENDPOINTS.purchaseOrder.update(poNumber), request)
  return data
}
