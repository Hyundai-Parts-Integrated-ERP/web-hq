import { api, ENDPOINTS } from '@/shared/api'
import type { Stock } from '../model/types'

export type UpdateThresholdRequest = {
  sku: string
  warehouseCode: string
  safetyStockOverride: number | null // null이면 창고별 값을 지우고 부품 기본값을 씀
}

export async function updateThreshold({ sku, warehouseCode, ...request }: UpdateThresholdRequest) {
  const { data } = await api.patch<Stock>(
    ENDPOINTS.inventory.threshold(sku, warehouseCode),
    request,
  )
  return data
}
