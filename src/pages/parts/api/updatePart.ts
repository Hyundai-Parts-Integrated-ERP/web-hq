// 서버는 보낸 값으로 전체를 변경
import { api, ENDPOINTS } from '@/shared/api'
import type { Part } from '../model/types'

export type UpdatePartRequest = {
  name: string
  category: string
  unitPrice: number
  safetyStock: number
  description?: string
  barcode?: string
  version: number
}

export async function updatePart({ sku, ...request }: UpdatePartRequest & { sku: string }) {
  const { data } = await api.patch<Part>(ENDPOINTS.item.update(sku), request)
  return data
}
