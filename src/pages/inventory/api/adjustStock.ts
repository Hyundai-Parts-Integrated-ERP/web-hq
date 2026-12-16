import { api, ENDPOINTS } from '@/shared/api'
import type { AdjustmentType, Stock } from '../model/types'

export type AdjustStockRequest = {
  sku: string
  warehouseCode: string
  adjustmentType: AdjustmentType
  quantity: number // 증가, 감소는 변동량, 실사는 최종 수량
  reasonCode: string
  memo?: string
  expectedVersion: number // 조회한 재고의 version => 그 사이 바뀌었으면 409
}

// 결과는 조정 후 재고와 이력 한 건 (화면은 재고만 사용)
type AdjustStockResponse = {
  stock: Stock
}

// Idempotency-Key: 같은 조정을 다시 보내도 한 번만 반영되게 하는 값 (UUID, 서버 필수)
export async function adjustStock({
  idempotencyKey,
  request,
}: {
  idempotencyKey: string
  request: AdjustStockRequest
}) {
  const { data } = await api.post<AdjustStockResponse>(ENDPOINTS.inventory.adjustments, request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data.stock
}
