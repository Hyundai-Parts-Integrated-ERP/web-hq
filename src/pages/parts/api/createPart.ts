import { api, ENDPOINTS } from '@/shared/api'
import type { Part } from '../model/types'

export type CreatePartRequest = {
  sku: string
  name: string
  category: string
  unit: string
  unitPrice: number
  safetyStock: number
  description?: string
}

export async function createPart(request: CreatePartRequest) {
  const { data } = await api.post<Part>(ENDPOINTS.item.create, request)
  return data
}
