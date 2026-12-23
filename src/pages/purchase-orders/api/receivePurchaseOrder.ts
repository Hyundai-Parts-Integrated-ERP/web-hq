import { api, ENDPOINTS } from '@/shared/api'
import type { PurchaseOrder } from '../model/types'

export type ReceivePurchaseOrderRequest = {
  poNumber: string
  version: number
  receivedDate: string // YYYY-MM-DD, 오늘 이후 불가
  memo?: string
  lines: { lineNo: number; quantity: number }[] // 모든 줄을 남은 수량 그대로 (전량 입고만)
}

// 입고 대기(CONFIRMED) => 입고 완료(RECEIVED). 입고 창고 재고가 늘어나고 되돌릴 수 없음
export async function receivePurchaseOrder({ poNumber, ...body }: ReceivePurchaseOrderRequest) {
  const { data } = await api.post<PurchaseOrder>(ENDPOINTS.purchaseOrder.receive(poNumber), body)
  return data
}
